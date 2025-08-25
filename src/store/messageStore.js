
const { getCurrentTime } = require('../utils/time');

class MessageStore {
  constructor() {
    // In-memory storage: Array of message objects
    this.messages = [];
    this.messageIdCounter = 1;
  }

  addMessage(fromUserId, toUserId, messageText) {
    const message = {
      id: this.messageIdCounter++,
      from_user_id: fromUserId,
      to_user_id: toUserId,
      message: messageText,
      timestamp: getCurrentTime()
    };

    this.messages.push(message);
    return message;
  }

  getConversation(user1Id, user2Id, limit = 50, offset = 0) {
    // Get messages between two users (bidirectional)
    const conversation = this.messages
      .filter(msg => 
        (msg.from_user_id === user1Id && msg.to_user_id === user2Id) ||
        (msg.from_user_id === user2Id && msg.to_user_id === user1Id)
      )
      .sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp))
      .slice(offset, offset + limit);

    return conversation;
  }

  getUserConversations(userId) {
    // Get all unique conversation partners for a user
    const partners = new Set();
    const conversations = [];

    this.messages.forEach(msg => {
      if (msg.from_user_id === userId) {
        partners.add(msg.to_user_id);
      } else if (msg.to_user_id === userId) {
        partners.add(msg.from_user_id);
      }
    });

    // For each partner, get the latest message and message count
    partners.forEach(partnerId => {
      const conversationMessages = this.getConversation(userId, partnerId);
      const latestMessage = conversationMessages[conversationMessages.length - 1];
      
      conversations.push({
        partner_user_id: partnerId,
        message_count: conversationMessages.length,
        latest_message: latestMessage || null
      });
    });

    // Sort by latest message timestamp
    conversations.sort((a, b) => {
      if (!a.latest_message) return 1;
      if (!b.latest_message) return -1;
      return new Date(b.latest_message.timestamp) - new Date(a.latest_message.timestamp);
    });

    return conversations;
  }

  getAllMessages() {
    return [...this.messages];
  }

  clearMessages() {
    this.messages = [];
    this.messageIdCounter = 1;
  }

  getMessageCount() {
    return this.messages.length;
  }
}

// Export singleton instance
const messageStore = new MessageStore();
module.exports = { messageStore, MessageStore };
