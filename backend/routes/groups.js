const express = require('express');
const router = express.Router();
const { auth } = require('../middleware/auth');
const { groupValidation, messageValidation } = require('../middleware/validation');
const {
  createGroup,
  getUserGroups,
  getGroupById,
  addMember,
  removeMember,
  updateMemberRole,
  getGroupMessages,
  sendGroupMessage,
  leaveGroup
} = require('../controllers/groupController');

// Route factory to pass io instance
const groupRoutes = (io) => {
  // Create group
  router.post('/create', auth, groupValidation, (req, res) => createGroup(req, res, io));

  // Get user's groups
  router.get('/my-groups', auth, getUserGroups);

  // Get group by ID
  router.get('/:groupId', auth, getGroupById);

  // Get group messages
  router.get('/:groupId/messages', auth, getGroupMessages);

  // Send group message
  router.post('/:groupId/messages', auth, messageValidation, (req, res) => sendGroupMessage(req, res, io));

  // Add members to group
  router.post('/:groupId/add-members', auth, (req, res) => addMember(req, res, io));

  // Remove member from group
  router.delete('/:groupId/members/:userId', auth, (req, res) => removeMember(req, res, io));

  // Update member role
  router.put('/:groupId/members/:userId/role', auth, (req, res) => updateMemberRole(req, res, io));

  // Leave group
  router.post('/:groupId/leave', auth, (req, res) => leaveGroup(req, res, io));

  return router;
};

module.exports = groupRoutes;
