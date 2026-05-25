import api from './api'

const groupService = {
  // Create new group
  createGroup: async (groupData) => {
    const response = await api.post('/groups/create', groupData)
    return response
  },

  // Get user's groups
  getUserGroups: async () => {
    const response = await api.get('/groups/my-groups')
    return response
  },

  // Get group by ID
  getGroupById: async (groupId) => {
    const response = await api.get(`/groups/${groupId}`)
    return response
  },

  // Get group messages
  getGroupMessages: async (groupId, params = {}) => {
    const response = await api.get(`/groups/${groupId}/messages`, { params })
    return response
  },

  // Send group message
  sendGroupMessage: async (groupId, messageData) => {
    const response = await api.post(`/groups/${groupId}/messages`, messageData)
    return response
  },

  // Add members to group
  addMember: async (groupId, memberData) => {
    const response = await api.post(`/groups/${groupId}/add-members`, memberData)
    return response
  },

  // Remove member from group
  removeMember: async (groupId, userId) => {
    const response = await api.delete(`/groups/${groupId}/members/${userId}`)
    return response
  },

  // Update member role
  updateMemberRole: async (groupId, userId, roleData) => {
    const response = await api.put(`/groups/${groupId}/members/${userId}/role`, roleData)
    return response
  },

  // Leave group
  leaveGroup: async (groupId) => {
    const response = await api.post(`/groups/${groupId}/leave`)
    return response
  }
}

export default groupService
