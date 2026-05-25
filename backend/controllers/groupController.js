const { prisma } = require('../config/database');
const { sendToGroup } = require('../socket/socketHandler');

const createGroup = async (req, res, io) => {
  try {
    const { name, description, memberIds } = req.body;
    const creatorId = req.user.id;

    if (!name || name.trim() === '') {
      return res.status(400).json({ error: 'Group name is required' });
    }

    // Create group
    const group = await prisma.group.create({
      data: {
        name: name.trim(),
        description: description?.trim() || null,
        createdBy: creatorId
      }
    });

    // Add creator as admin
    await prisma.groupMember.create({
      data: {
        groupId: group.id,
        userId: creatorId,
        role: 'ADMIN'
      }
    });

    // Add additional members if provided
    if (memberIds && Array.isArray(memberIds) && memberIds.length > 0) {
      const memberData = memberIds.map(userId => ({
        groupId: group.id,
        userId,
        role: 'MEMBER'
      }));

      await prisma.groupMember.createMany({
        data: memberData,
        skipDuplicates: true
      });
    }

    // Get complete group with members
    const completeGroup = await prisma.group.findUnique({
      where: { id: group.id },
      include: {
        members: {
          include: {
            user: {
              select: {
                id: true,
                username: true,
                email: true,
                avatar: true,
                status: true
              }
            }
          }
        },
        creator: {
          select: {
            id: true,
            username: true,
            avatar: true
          }
        }
      }
    });

    res.status(201).json({
      message: 'Group created successfully',
      group: completeGroup
    });
  } catch (error) {
    console.error('Create group error:', error);
    res.status(500).json({ error: 'Server error while creating group' });
  }
};

const getUserGroups = async (req, res) => {
  try {
    const userId = req.user.id;

    const groups = await prisma.groupMember.findMany({
      where: {
        userId: userId
      },
      include: {
        group: {
          include: {
            creator: {
              select: {
                id: true,
                username: true,
                avatar: true
              }
            },
            members: {
              select: {
                userId: true,
                role: true,
                user: {
                  select: {
                    id: true,
                    username: true,
                    avatar: true,
                    status: true
                  }
                }
              }
            },
            messages: {
              orderBy: {
                createdAt: 'desc'
              },
              take: 1,
              select: {
                id: true,
                content: true,
                createdAt: true,
                sender: {
                  select: {
                    id: true,
                    username: true,
                    avatar: true
                  }
                }
              }
            }
          }
        }
      },
      orderBy: {
        joinedAt: 'desc'
      }
    });

    const userGroups = groups.map(gm => gm.group);

    res.json({ groups: userGroups });
  } catch (error) {
    console.error('Get user groups error:', error);
    res.status(500).json({ error: 'Server error while fetching user groups' });
  }
};

const getGroupById = async (req, res) => {
  try {
    const { groupId } = req.params;
    const userId = req.user.id;

    // Check if user is member of the group
    const membership = await prisma.groupMember.findUnique({
      where: {
        groupId_userId: {
          groupId,
          userId
        }
      }
    });

    if (!membership) {
      return res.status(403).json({ error: 'Not a member of this group' });
    }

    const group = await prisma.group.findUnique({
      where: { id: groupId },
      include: {
        creator: {
          select: {
            id: true,
            username: true,
            avatar: true
          }
        },
        members: {
          include: {
            user: {
              select: {
                id: true,
                username: true,
                email: true,
                avatar: true,
                status: true,
                lastSeen: true
              }
            }
          }
        }
      }
    });

    res.json({ group });
  } catch (error) {
    console.error('Get group by ID error:', error);
    res.status(500).json({ error: 'Server error while fetching group' });
  }
};

const addMember = async (req, res, io) => {
  try {
    const { groupId } = req.params;
    const { userIds } = req.body;
    const currentUserId = req.user.id;

    // Check if current user is admin or moderator
    const membership = await prisma.groupMember.findUnique({
      where: {
        groupId_userId: {
          groupId,
          userId: currentUserId
        }
      }
    });

    if (!membership || !['ADMIN', 'MODERATOR'].includes(membership.role)) {
      return res.status(403).json({ error: 'Only admins and moderators can add members' });
    }

    if (!userIds || !Array.isArray(userIds) || userIds.length === 0) {
      return res.status(400).json({ error: 'User IDs are required' });
    }

    // Add members
    const memberData = userIds.map(userId => ({
      groupId,
      userId,
      role: 'MEMBER'
    }));

    const result = await prisma.groupMember.createMany({
      data: memberData,
      skipDuplicates: true
    });

    // Get added users info
    const addedUsers = await prisma.user.findMany({
      where: {
        id: { in: userIds }
      },
      select: {
        id: true,
        username: true,
        email: true,
        avatar: true,
        status: true
      }
    });

    // Notify group members
    sendToGroup(io, groupId, 'members_added', {
      groupId,
      members: addedUsers,
      addedBy: {
        id: currentUserId,
        username: req.user.username
      }
    });

    res.json({
      message: 'Members added successfully',
      addedCount: result.count,
      members: addedUsers
    });
  } catch (error) {
    console.error('Add member error:', error);
    res.status(500).json({ error: 'Server error while adding members' });
  }
};

const removeMember = async (req, res, io) => {
  try {
    const { groupId, userId } = req.params;
    const currentUserId = req.user.id;

    // Check permissions
    const membership = await prisma.groupMember.findUnique({
      where: {
        groupId_userId: {
          groupId,
          userId: currentUserId
        }
      }
    });

    const targetMembership = await prisma.groupMember.findUnique({
      where: {
        groupId_userId: {
          groupId,
          userId
        }
      }
    });

    if (!targetMembership) {
      return res.status(404).json({ error: 'User is not a member of this group' });
    }

    // Users can remove themselves, admins can remove anyone
    if (currentUserId !== userId && (!membership || !['ADMIN'].includes(membership.role))) {
      return res.status(403).json({ error: 'Only admins can remove other members' });
    }

    // Remove member
    await prisma.groupMember.delete({
      where: {
        groupId_userId: {
          groupId,
          userId
        }
      }
    });

    // Get removed user info
    const removedUser = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        username: true,
        avatar: true
      }
    });

    // Notify group members
    sendToGroup(io, groupId, 'member_removed', {
      groupId,
      removedUser,
      removedBy: {
        id: currentUserId,
        username: req.user.username
      }
    });

    res.json({
      message: 'Member removed successfully',
      removedUser
    });
  } catch (error) {
    console.error('Remove member error:', error);
    res.status(500).json({ error: 'Server error while removing member' });
  }
};

const updateMemberRole = async (req, res, io) => {
  try {
    const { groupId, userId } = req.params;
    const { role } = req.body;
    const currentUserId = req.user.id;

    if (!['ADMIN', 'MODERATOR', 'MEMBER'].includes(role)) {
      return res.status(400).json({ error: 'Invalid role' });
    }

    // Check if current user is admin
    const membership = await prisma.groupMember.findUnique({
      where: {
        groupId_userId: {
          groupId,
          userId: currentUserId
        }
      }
    });

    if (!membership || membership.role !== 'ADMIN') {
      return res.status(403).json({ error: 'Only admins can update member roles' });
    }

    // Update member role
    const updatedMembership = await prisma.groupMember.update({
      where: {
        groupId_userId: {
          groupId,
          userId
        }
      },
      data: { role }
    });

    // Get updated user info
    const updatedUser = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        username: true,
        avatar: true
      }
    });

    // Notify group members
    sendToGroup(io, groupId, 'member_role_updated', {
      groupId,
      user: updatedUser,
      newRole: role,
      updatedBy: {
        id: currentUserId,
        username: req.user.username
      }
    });

    res.json({
      message: 'Member role updated successfully',
      user: updatedUser,
      newRole: role
    });
  } catch (error) {
    console.error('Update member role error:', error);
    res.status(500).json({ error: 'Server error while updating member role' });
  }
};

const getGroupMessages = async (req, res) => {
  try {
    const { groupId } = req.params;
    const userId = req.user.id;
    const { page = 1, limit = 50, before } = req.query;
    const skip = (page - 1) * limit;

    // Check if user is member of the group
    const membership = await prisma.groupMember.findUnique({
      where: {
        groupId_userId: {
          groupId,
          userId
        }
      }
    });

    if (!membership) {
      return res.status(403).json({ error: 'Not a member of this group' });
    }

    const where = {
      groupId,
      isDeleted: false
    };

    if (before) {
      where.createdAt = {
        lt: new Date(before)
      };
    }

    const messages = await prisma.groupMessage.findMany({
      where,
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
      },
      orderBy: {
        createdAt: 'desc'
      },
      skip: parseInt(skip),
      take: parseInt(limit)
    });

    res.json({
      messages: messages.reverse(), // Reverse to show oldest first
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        hasMore: messages.length === parseInt(limit)
      }
    });
  } catch (error) {
    console.error('Get group messages error:', error);
    res.status(500).json({ error: 'Server error while fetching group messages' });
  }
};

const sendGroupMessage = async (req, res, io) => {
  try {
    const { groupId } = req.params;
    const { content, type = 'TEXT' } = req.body;
    const senderId = req.user.id;

    if (!content || content.trim() === '') {
      return res.status(400).json({ error: 'Message content cannot be empty' });
    }

    // Check if user is member of the group
    const membership = await prisma.groupMember.findUnique({
      where: {
        groupId_userId: {
          groupId,
          userId: senderId
        }
      }
    });

    if (!membership) {
      return res.status(403).json({ error: 'Not a member of this group' });
    }

    // Create message
    const message = await prisma.groupMessage.create({
      data: {
        groupId,
        senderId,
        content: content.trim(),
        type: type.toUpperCase()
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

    // Send real-time message to group
    sendToGroup(io, groupId, 'new_group_message', message);

    res.status(201).json({
      message: 'Message sent successfully',
      data: message
    });
  } catch (error) {
    console.error('Send group message error:', error);
    res.status(500).json({ error: 'Server error while sending group message' });
  }
};

const leaveGroup = async (req, res, io) => {
  try {
    const { groupId } = req.params;
    const userId = req.user.id;

    // Check if user is member of the group
    const membership = await prisma.groupMember.findUnique({
      where: {
        groupId_userId: {
          groupId,
          userId
        }
      }
    });

    if (!membership) {
      return res.status(404).json({ error: 'Not a member of this group' });
    }

    // Remove member
    await prisma.groupMember.delete({
      where: {
        groupId_userId: {
          groupId,
          userId
        }
      }
    });

    // Get user info
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        username: true,
        avatar: true
      }
    });

    // Notify group members
    sendToGroup(io, groupId, 'member_left', {
      groupId,
      user
    });

    res.json({
      message: 'Left group successfully',
      group: { id: groupId }
    });
  } catch (error) {
    console.error('Leave group error:', error);
    res.status(500).json({ error: 'Server error while leaving group' });
  }
};

module.exports = {
  createGroup,
  getUserGroups,
  getGroupById,
  addMember,
  removeMember,
  updateMemberRole,
  getGroupMessages,
  sendGroupMessage,
  leaveGroup
};
