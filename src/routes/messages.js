
const express = require('express');
const { messageStore } = require('../store/messageStore');
const { validateMessage } = require('../utils/validation');
const { getCurrentTime } = require('../utils/time');

const router = express.Router();

// GET /messages/:user1_id/:user2_id - Get conversation between two users
router.get('/messages/:user1_id/:user2_id', (req, res) => {
  try {
    const { user1_id, user2_id } = req.params;
    const { limit = 50, offset = 0 } = req.query;

    if (!user1_id || !user2_id) {
      return res.status(400).json({
        error: 'Both user1_id and user2_id are required'
      });
    }

    const messages = messageStore.getConversation(user1_id, user2_id, parseInt(limit), parseInt(offset));
    
    res.json({
      messages,
      total: messages.length,
      user1_id,
      user2_id
    });
  } catch (error) {
    console.error('Error fetching conversation:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// POST /messages - Send a message (alternative to WebSocket)
router.post('/messages', (req, res) => {
  try {
    const message = req.body;
    
    // Validate message
    const validation = validateMessage(message);
    if (!validation.isValid) {
      return res.status(400).json({ error: validation.error });
    }

    if (message.type !== 'message') {
      return res.status(400).json({ error: 'Only message type is supported via REST API' });
    }

    const { from_user_id, to_user_id, message: messageText } = message;
    
    // Store the message
    const storedMessage = messageStore.addMessage(from_user_id, to_user_id, messageText);
    
    res.status(201).json({
      success: true,
      message: storedMessage
    });
  } catch (error) {
    console.error('Error sending message:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// GET /conversations/:user_id - Get all conversations for a user
router.get('/conversations/:user_id', (req, res) => {
  try {
    const { user_id } = req.params;
    
    if (!user_id) {
      return res.status(400).json({ error: 'user_id is required' });
    }

    const conversations = messageStore.getUserConversations(user_id);
    
    res.json({
      user_id,
      conversations
    });
  } catch (error) {
    console.error('Error fetching conversations:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;
