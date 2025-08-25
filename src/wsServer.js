
const WebSocket = require('ws');
const { validateMessage } = require('./utils/validation');
const { messageStore } = require('./store/messageStore');
const { getCurrentTime } = require('./utils/time');

// In-memory mapping of user_id => Set of WebSocket connections
const userConnections = new Map();

function initializeWebSocketServer(server) {
  const wss = new WebSocket.Server({ server });

  wss.on('connection', (ws, req) => {
    const url = new URL(req.url, `http://${req.headers.host}`);
    const userId = url.searchParams.get('user_id');

    if (!userId) {
      ws.close(1008, 'user_id query parameter is required');
      return;
    }

    // Add connection to user mapping
    if (!userConnections.has(userId)) {
      userConnections.set(userId, new Set());
    }
    userConnections.get(userId).add(ws);

    console.log(`User ${userId} connected`);

    // Send connection acknowledgment
    ws.send(JSON.stringify({
      type: 'connection_ack',
      user_id: userId,
      timestamp: getCurrentTime()
    }));

    ws.on('message', (data) => {
      try {
        const message = JSON.parse(data.toString());
        
        // Validate message
        const validation = validateMessage(message);
        if (!validation.isValid) {
          ws.send(JSON.stringify({
            type: 'error',
            error: validation.error,
            timestamp: getCurrentTime()
          }));
          return;
        }

        // Handle different message types
        switch (message.type) {
          case 'message':
            handleChatMessage(message, ws);
            break;
          case 'typing':
            handleTypingIndicator(message, true);
            break;
          case 'typing_stop':
            handleTypingIndicator(message, false);
            break;
          default:
            ws.send(JSON.stringify({
              type: 'error',
              error: 'Unknown message type',
              timestamp: getCurrentTime()
            }));
        }
      } catch (error) {
        console.error('Error processing message:', error);
        ws.send(JSON.stringify({
          type: 'error',
          error: 'Invalid JSON format',
          timestamp: getCurrentTime()
        }));
      }
    });

    ws.on('close', () => {
      // Remove connection from user mapping
      if (userConnections.has(userId)) {
        userConnections.get(userId).delete(ws);
        if (userConnections.get(userId).size === 0) {
          userConnections.delete(userId);
        }
      }
      console.log(`User ${userId} disconnected`);
    });

    ws.on('error', (error) => {
      console.error(`WebSocket error for user ${userId}:`, error);
    });
  });

  return wss;
}

function handleChatMessage(message, senderWs) {
  const { from_user_id, to_user_id, message: messageText } = message;
  
  // Store the message
  const storedMessage = messageStore.addMessage(from_user_id, to_user_id, messageText);
  
  // Send to recipient(s)
  const recipientConnections = userConnections.get(to_user_id);
  if (recipientConnections) {
    const messagePayload = JSON.stringify({
      type: 'message',
      from_user_id,
      to_user_id,
      message: messageText,
      timestamp: storedMessage.timestamp,
      id: storedMessage.id
    });

    recipientConnections.forEach(ws => {
      if (ws.readyState === WebSocket.OPEN) {
        ws.send(messagePayload);
      }
    });
  }

  // Send confirmation to sender
  senderWs.send(JSON.stringify({
    type: 'message_sent',
    from_user_id,
    to_user_id,
    message: messageText,
    timestamp: storedMessage.timestamp,
    id: storedMessage.id
  }));
}

function handleTypingIndicator(message, isTyping) {
  const { from_user_id, to_user_id } = message;
  
  // Send typing indicator to recipient(s)
  const recipientConnections = userConnections.get(to_user_id);
  if (recipientConnections) {
    const typingPayload = JSON.stringify({
      type: isTyping ? 'typing' : 'typing_stop',
      from_user_id,
      to_user_id,
      timestamp: getCurrentTime()
    });

    recipientConnections.forEach(ws => {
      if (ws.readyState === WebSocket.OPEN) {
        ws.send(typingPayload);
      }
    });
  }
}

function getConnectedUsers() {
  return Array.from(userConnections.keys());
}

function getUserConnectionCount(userId) {
  return userConnections.has(userId) ? userConnections.get(userId).size : 0;
}

module.exports = {
  initializeWebSocketServer,
  getConnectedUsers,
  getUserConnectionCount,
  userConnections
};
