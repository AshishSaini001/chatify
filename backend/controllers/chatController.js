const { prisma } = require('../config/database');
const { sendToUser } = require('../socket/socketHandler');

const getChatHistory = async (req, res) => {
  try {
    console.log("=== getChatHistory START ===");
    console.log("getChatHistory called with params:", req.params);
    const { userId } = req.params;
    const currentUserId = req.user.id;
    const { page = 1, limit = 50, before } = req.query;
    const skip = (page - 1) * limit;

    console.log("Fetching chat history between users:", currentUserId, "and", userId);
    console.log("Page:", page, "Limit:", limit, "Skip:", skip);

    // Simple test query first
    console.log("Testing basic user query...");
    const testUser = await prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, username: true }
    });
    console.log("Test user result:", testUser);

    if (!testUser) {
      console.log("User not found:", userId);
      return res.status(404).json({ error: 'User not found' });
    }

    console.log("User found, proceeding with message query...");
    const where = {
      OR: [
        {
          senderId: currentUserId,
          receiverId: userId
        },
        {
          senderId: userId,
          receiverId: currentUserId
        }
      ],
      isDeleted: false
    };

    if (before) {
      where.createdAt = {
        lt: new Date(before)
      };
    }

    console.log("Where clause:", where);

    // Simplified query without complex relationships to avoid Prisma errors
    const messages = await prisma.message.findMany({
      where,
      select: {
        id: true,
        content: true,
        type: true,
        isEdited: true,
        editedAt: true,
        createdAt: true,
        senderId: true,
        receiverId: true
      },
      orderBy: {
        createdAt: 'desc'
      },
      skip: parseInt(skip),
      take: parseInt(limit)
    });

    console.log("Found messages:", messages.length);

    // Mark messages as read
    console.log("Marking messages as read...");
    try {
      await prisma.message.updateMany({
        where: {
          senderId: userId,
          receiverId: currentUserId,
          isRead: false
        },
        data: {
          isRead: true,
          readAt: new Date()
        }
      });
      console.log("Messages marked as read successfully");
    } catch (readError) {
      console.error("Error marking messages as read:", readError);
      // Continue anyway - this is not critical
    }

    // Get unread count
    console.log("Getting unread count...");
    let unreadCount = 0;
    try {
      unreadCount = await prisma.message.count({
        where: {
          senderId: userId,
          receiverId: currentUserId,
          isRead: false,
          isDeleted: false
        }
      });
      console.log("Unread count:", unreadCount);
    } catch (countError) {
      console.error("Error getting unread count:", countError);
      // Continue anyway - this is not critical
    }

    console.log("Preparing response...");
    const response = {
      messages: messages.reverse(), // Reverse to show oldest first
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        hasMore: messages.length === parseInt(limit)
      },
      unreadCount
    };
    
    console.log("Response prepared, sending to client...");
    res.json(response);
    console.log("Response sent successfully");
  } catch (err) {
    console.error("=== CHAT HISTORY ERROR ===");
    console.error("Error details:", err);
    console.error("Error message:", err.message);
    console.error("Error stack:", err.stack);
    console.error("Request params:", req.params);
    console.error("Request user:", req.user);
    console.error("Request query:", req.query);
    console.error("=== END CHAT HISTORY ERROR ===");
    res.status(500).json({error: err.message});
  }
};

const sendMessage = async (req, res, io) => {
  try {
    console.log('sendMessage called with:', req.body)
    console.log('User from token:', req.user)
    
    const { receiverId, content, type = 'TEXT' } = req.body;
    const senderId = req.user.id;

    console.log('Processing message:', { senderId, receiverId, content, type })

    if (!content || content.trim() === '') {
      return res.status(400).json({ error: 'Message content cannot be empty' });
    }

    // Create message
    const message = await prisma.message.create({
      data: {
        senderId,
        receiverId,
        content: content.trim(),
        type: type.toUpperCase()
      },
      select: {
        id: true,
        senderId: true,
        receiverId: true,
        content: true,
        type: true,
        isEdited: true,
        editedAt: true,
        createdAt: true,
        sender: {
          select: {
            id: true,
            username: true,
            avatar: true
          }
        },
        receiver: {
          select: {
            id: true,
            username: true,
            avatar: true
          }
        }
      }
    });

    console.log('Message created successfully:', message)

    // Send real-time notification to receiver
    const sent = sendToUser(io, receiverId, 'new_message', message);
    console.log('Socket notification sent:', sent)

    res.status(201).json({
      message,
      delivered: sent
    });
  } catch (error) {
    console.error('Send message error:', error);
    res.status(500).json({ error: 'Server error while sending message' });
  }
};

const editMessage = async (req, res, io) => {
  try {
    const { messageId } = req.params;
    const { content } = req.body;
    const userId = req.user.id;

    if (!content || content.trim() === '') {
      return res.status(400).json({ error: 'Message content cannot be empty' });
    }

    // Check if message exists and belongs to user
    const existingMessage = await prisma.message.findFirst({
      where: {
        id: messageId,
        senderId: userId,
        isDeleted: false
      }
    });

    if (!existingMessage) {
      return res.status(404).json({ error: 'Message not found or unauthorized' });
    }

    // Update message
    const updatedMessage = await prisma.message.update({
      where: { id: messageId },
      data: {
        content: content.trim(),
        isEdited: true,
        editedAt: new Date()
      },
      select: {
        id: true,
        content: true,
        type: true,
        isEdited: true,
        editedAt: true,
        createdAt: true,
        sender: {
          select: {
            id: true,
            username: true,
            avatar: true
          }
        }
      }
    });

    // Send real-time update to receiver
    sendToUser(io, existingMessage.receiverId, 'message_edited', updatedMessage);

    res.json({
      message: 'Message updated successfully',
      data: updatedMessage
    });
  } catch (error) {
    console.error('Edit message error:', error);
    res.status(500).json({ error: 'Server error while editing message' });
  }
};

const deleteMessage = async (req, res, io) => {
  try {
    const { messageId } = req.params;
    const userId = req.user.id;

    // Check if message exists and belongs to user
    const existingMessage = await prisma.message.findFirst({
      where: {
        id: messageId,
        senderId: userId,
        isDeleted: false
      }
    });

    if (!existingMessage) {
      return res.status(404).json({ error: 'Message not found or unauthorized' });
    }

    // Soft delete message
    await prisma.message.update({
      where: { id: messageId },
      data: {
        isDeleted: true,
        deletedAt: new Date()
      }
    });

    // Send real-time update to receiver
    sendToUser(io, existingMessage.receiverId, 'message_deleted', {
      messageId,
      senderId: userId
    });

    res.json({ message: 'Message deleted successfully' });
  } catch (error) {
    console.error('Delete message error:', error);
    res.status(500).json({ error: 'Server error while deleting message' });
  }
};

const addReaction = async (req, res, io) => {
  try {
    const { messageId } = req.params;
    const { emoji } = req.body;
    const userId = req.user.id;

    // Check if message exists
    const message = await prisma.message.findFirst({
      where: {
        id: messageId,
        isDeleted: false
      }
    });

    if (!message) {
      return res.status(404).json({ error: 'Message not found' });
    }

    // Check if reaction already exists
    const existingReaction = await prisma.messageReaction.findUnique({
      where: {
        messageId_userId_emoji: {
          messageId,
          userId,
          emoji
        }
      }
    });

    if (existingReaction) {
      return res.status(400).json({ error: 'Reaction already exists' });
    }

    // Create reaction
    const reaction = await prisma.messageReaction.create({
      data: {
        messageId,
        userId,
        emoji
      },
      select: {
        id: true,
        emoji: true,
        user: {
          select: {
            id: true,
            username: true
          }
        }
      }
    });

    // Send real-time update
    const receiverId = message.senderId === userId ? message.receiverId : message.senderId;
    sendToUser(io, receiverId, 'reaction_added', {
      messageId,
      reaction
    });

    res.status(201).json({
      message: 'Reaction added successfully',
      reaction
    });
  } catch (error) {
    console.error('Add reaction error:', error);
    res.status(500).json({ error: 'Server error while adding reaction' });
  }
};

const removeReaction = async (req, res, io) => {
  try {
    const { messageId, emoji } = req.params;
    const userId = req.user.id;

    // Find and delete reaction
    const reaction = await prisma.messageReaction.findUnique({
      where: {
        messageId_userId_emoji: {
          messageId,
          userId,
          emoji
        }
      }
    });

    if (!reaction) {
      return res.status(404).json({ error: 'Reaction not found' });
    }

    await prisma.messageReaction.delete({
      where: {
        messageId_userId_emoji: {
          messageId,
          userId,
          emoji
        }
      }
    });

    // Get message for sending update
    const message = await prisma.message.findUnique({
      where: { id: messageId }
    });

    // Send real-time update
    const receiverId = message.senderId === userId ? message.receiverId : message.senderId;
    sendToUser(io, receiverId, 'reaction_removed', {
      messageId,
      emoji,
      userId
    });

    res.json({ message: 'Reaction removed successfully' });
  } catch (error) {
    console.error('Remove reaction error:', error);
    res.status(500).json({ error: 'Server error while removing reaction' });
  }
};

const getUnreadCount = async (req, res) => {
  try {
    const userId = req.user.id;

    const unreadCount = await prisma.message.count({
      where: {
        receiverId: userId,
        isRead: false,
        isDeleted: false
      }
    });

    res.json({ unreadCount });
  } catch (error) {
    console.error('Get unread count error:', error);
    res.status(500).json({ error: 'Server error while fetching unread count' });
  }
};

const getChatList = async (req, res) => {
  try {
    console.log("getChatList called for user:", req.user.id);
    const userId = req.user.id;

    // Get all unique conversations
    const conversations = await prisma.message.findMany({
      where: {
        OR: [
          { senderId: userId },
          { receiverId: userId }
        ],
        isDeleted: false
      },
      select: {
        id: true,
        content: true,
        createdAt: true,
        senderId: true,
        receiverId: true,
        isRead: true,
        sender: {
          select: {
            id: true,
            username: true,
            avatar: true,
            status: true,
            lastSeen: true
          }
        },
        receiver: {
          select: {
            id: true,
            username: true,
            avatar: true,
            status: true,
            lastSeen: true
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      }
    });

    // Process conversations to get unique chat partners
    const chatMap = new Map();

    conversations.forEach(msg => {
      const otherUser = msg.senderId === userId ? msg.receiver : msg.sender;
      const otherUserId = otherUser.id;

      if (!chatMap.has(otherUserId)) {
        chatMap.set(otherUserId, {
          user: otherUser,
          lastMessage: {
            id: msg.id,
            content: msg.content,
            createdAt: msg.createdAt,
            senderId: msg.senderId
          },
          unreadCount: 0
        });
      }

      // Count unread messages
      if (msg.receiverId === userId && !msg.isRead) {
        chatMap.get(otherUserId).unreadCount++;
      }
    });

    const chatList = Array.from(chatMap.values()).sort((a, b) => 
      new Date(b.lastMessage.createdAt) - new Date(a.lastMessage.createdAt)
    );

    console.log("Chat list found:", chatList.length, "conversations");
    res.json({ chatList });
  } catch (err) {
    console.error("Chat list error:", err);
    res.status(500).json({error: err.message});
  }
};

module.exports = {
  getChatHistory,
  sendMessage,
  editMessage,
  deleteMessage,
  addReaction,
  removeReaction,
  getUnreadCount,
  getChatList
};
