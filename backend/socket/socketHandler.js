const jwt = require('jsonwebtoken');
const { prisma } = require('../config/database');

const onlineUsers = new Map(); // userId -> socketId
const socketUsers = new Map(); // socketId -> userId

const authenticateSocket = async (socket, next) => {
  try {
    const token = socket.handshake.auth.token;
    if (!token) {
      return next(new Error('Authentication error'));
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await prisma.user.findUnique({
      where: { id: decoded.userId },
      select: {
        id: true,
        username: true,
        email: true,
        avatar: true,
        status: true,
        lastSeen: true
      }
    });

    if (!user) {
      return next(new Error('User not found'));
    }

    socket.user = user;
    next();
  } catch (error) {
    next(new Error('Authentication error'));
  }
};

const initializeSocket = (io) => {
  io.use(authenticateSocket);

  io.on('connection', (socket) => {
    console.log(`User connected: ${socket.user.username} (${socket.id})`);

    // Store user connection
    onlineUsers.set(socket.user.id, socket.id);
    socketUsers.set(socket.id, socket.user.id);

    // Update user status to online
    updateUserStatus(socket.user.id, 'online');

    // Join user to their personal room
    socket.join(`user_${socket.user.id}`);

    // Broadcast online users
    broadcastOnlineUsers(io);

    // Handle typing indicators
    socket.on('typing_start', (data) => {
      const { receiverId } = data;
      socket.to(`user_${receiverId}`).emit('user_typing', {
        userId: socket.user.id,
        username: socket.user.username,
        isTyping: true
      });
    });

    socket.on('typing_stop', (data) => {
      const { receiverId } = data;
      socket.to(`user_${receiverId}`).emit('user_typing', {
        userId: socket.user.id,
        username: socket.user.username,
        isTyping: false
      });
    });

    // Handle message read status
    socket.on('mark_messages_read', async (data) => {
      try {
        const { senderId } = data;
        
        await prisma.message.updateMany({
          where: {
            senderId,
            receiverId: socket.user.id,
            isRead: false
          },
          data: {
            isRead: true,
            readAt: new Date()
          }
        });

        // Notify sender that messages were read
        socket.to(`user_${senderId}`).emit('messages_read', {
          readerId: socket.user.id,
          readerName: socket.user.username
        });
      } catch (error) {
        console.error('Error marking messages as read:', error);
      }
    });

    // Handle joining group rooms
    socket.on('join_group', async (data) => {
      try {
        const { groupId } = data;
        
        // Check if user is member of the group
        const membership = await prisma.groupMember.findUnique({
          where: {
            groupId_userId: {
              groupId,
              userId: socket.user.id
            }
          }
        });

        if (membership) {
          socket.join(`group_${groupId}`);
          socket.emit('joined_group', { groupId });
        } else {
          socket.emit('error', { message: 'Not a member of this group' });
        }
      } catch (error) {
        console.error('Error joining group:', error);
        socket.emit('error', { message: 'Failed to join group' });
      }
    });

    // Handle leaving group rooms
    socket.on('leave_group', (data) => {
      const { groupId } = data;
      socket.leave(`group_${groupId}`);
      socket.emit('left_group', { groupId });
    });

    // Handle group typing indicators
    socket.on('group_typing_start', (data) => {
      const { groupId } = data;
      socket.to(`group_${groupId}`).emit('group_user_typing', {
        userId: socket.user.id,
        username: socket.user.username,
        groupId,
        isTyping: true
      });
    });

    socket.on('group_typing_stop', (data) => {
      const { groupId } = data;
      socket.to(`group_${groupId}`).emit('group_user_typing', {
        userId: socket.user.id,
        username: socket.user.username,
        groupId,
        isTyping: false
      });
    });

    // Handle disconnection
    socket.on('disconnect', async () => {
      console.log(`User disconnected: ${socket.user.username} (${socket.id})`);

      // Only mark offline if this disconnect belongs to the currently tracked socket.
      // This prevents false offline status during reconnects or multi-tab sessions.
      const activeSocketId = onlineUsers.get(socket.user.id);
      if (activeSocketId === socket.id) {
        onlineUsers.delete(socket.user.id);

        // Update user status to offline
        await updateUserStatus(socket.user.id, 'offline');

        // Broadcast updated online users
        broadcastOnlineUsers(io);
      }

      socketUsers.delete(socket.id);
    });

    // Handle errors
    socket.on('error', (error) => {
      console.error(`Socket error for ${socket.user.username}:`, error);
    });
  });
};

const updateUserStatus = async (userId, status) => {
  try {
    await prisma.user.update({
      where: { id: userId },
      data: {
        status,
        lastSeen: new Date()
      }
    });
  } catch (error) {
    console.error('Error updating user status:', error);
  }
};

const broadcastOnlineUsers = async (io) => {
  try {
    const onlineUserIds = Array.from(onlineUsers.keys());
    
    const users = await prisma.user.findMany({
      where: {
        id: { in: onlineUserIds }
      },
      select: {
        id: true,
        username: true,
        avatar: true,
        status: true,
        lastSeen: true
      }
    });

    io.emit('online_users', { users });
  } catch (error) {
    console.error('Error broadcasting online users:', error);
  }
};

// Helper function to get socket ID by user ID
const getSocketIdByUserId = (userId) => {
  return onlineUsers.get(userId);
};

// Helper function to send message to specific user
const sendToUser = (io, userId, event, data) => {
  const socketId = getSocketIdByUserId(userId);
  if (socketId) {
    io.to(socketId).emit(event, data);
    return true;
  }
  return false;
};

// Helper function to send message to group
const sendToGroup = (io, groupId, event, data) => {
  io.to(`group_${groupId}`).emit(event, data);
};

module.exports = {
  initializeSocket,
  getSocketIdByUserId,
  sendToUser,
  sendToGroup,
  onlineUsers
};
