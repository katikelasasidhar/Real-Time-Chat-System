
const WebSocket = require('ws');
const http = require('http');
const { initializeWebSocketServer } = require('../../src/wsServer');
const { messageStore } = require('../../src/store/messageStore');

describe('WebSocket Integration Tests', () => {
  let server;
  let wss;
  const PORT = 3001;

  beforeAll((done) => {
    server = http.createServer();
    wss = initializeWebSocketServer(server);
    server.listen(PORT, done);
  });

  afterAll((done) => {
    if (wss) {
      wss.close();
    }
    server.close(done);
  });

  beforeEach(() => {
    messageStore.clearMessages();
  });

  test('should connect with user_id', (done) => {
    const ws = new WebSocket(`ws://localhost:${PORT}?user_id=alice`);
    
    ws.on('open', () => {
      expect(ws.readyState).toBe(WebSocket.OPEN);
      ws.close();
    });

    ws.on('close', () => {
      done();
    });
  });

  test('should reject connection without user_id', (done) => {
    const ws = new WebSocket(`ws://localhost:${PORT}`);
    
    ws.on('close', (code, reason) => {
      expect(code).toBe(1008);
      expect(reason.toString()).toBe('user_id query parameter is required');
      done();
    });
  });

  test('should send connection acknowledgment', (done) => {
    const ws = new WebSocket(`ws://localhost:${PORT}?user_id=alice`);
    
    ws.on('message', (data) => {
      const message = JSON.parse(data.toString());
      expect(message.type).toBe('connection_ack');
      expect(message.user_id).toBe('alice');
      ws.close();
      done();
    });
  });

  test('should handle chat messages between users', (done) => {
    const alice = new WebSocket(`ws://localhost:${PORT}?user_id=alice`);
    const bob = new WebSocket(`ws://localhost:${PORT}?user_id=bob`);
    
    let aliceConnected = false;
    let bobConnected = false;
    let messageReceived = false;

    alice.on('message', (data) => {
      const message = JSON.parse(data.toString());
      if (message.type === 'connection_ack') {
        aliceConnected = true;
        checkAndSendMessage();
      } else if (message.type === 'message_sent') {
        expect(message.from_user_id).toBe('alice');
        expect(message.to_user_id).toBe('bob');
        expect(message.message).toBe('Hello Bob!');
      }
    });

    bob.on('message', (data) => {
      const message = JSON.parse(data.toString());
      if (message.type === 'connection_ack') {
        bobConnected = true;
        checkAndSendMessage();
      } else if (message.type === 'message') {
        expect(message.from_user_id).toBe('alice');
        expect(message.to_user_id).toBe('bob');
        expect(message.message).toBe('Hello Bob!');
        messageReceived = true;
        alice.close();
        bob.close();
        done();
      }
    });

    function checkAndSendMessage() {
      if (aliceConnected && bobConnected) {
        alice.send(JSON.stringify({
          type: 'message',
          from_user_id: 'alice',
          to_user_id: 'bob',
          message: 'Hello Bob!'
        }));
      }
    }
  });

  test('should handle typing indicators', (done) => {
    const alice = new WebSocket(`ws://localhost:${PORT}?user_id=alice`);
    const bob = new WebSocket(`ws://localhost:${PORT}?user_id=bob`);
    
    let aliceConnected = false;
    let bobConnected = false;

    alice.on('message', (data) => {
      const message = JSON.parse(data.toString());
      if (message.type === 'connection_ack') {
        aliceConnected = true;
        checkAndSendTyping();
      }
    });

    bob.on('message', (data) => {
      const message = JSON.parse(data.toString());
      if (message.type === 'connection_ack') {
        bobConnected = true;
        checkAndSendTyping();
      } else if (message.type === 'typing') {
        expect(message.from_user_id).toBe('alice');
        expect(message.to_user_id).toBe('bob');
        alice.close();
        bob.close();
        done();
      }
    });

    function checkAndSendTyping() {
      if (aliceConnected && bobConnected) {
        alice.send(JSON.stringify({
          type: 'typing',
          from_user_id: 'alice',
          to_user_id: 'bob'
        }));
      }
    }
  });

  test('should reject invalid messages', (done) => {
    const ws = new WebSocket(`ws://localhost:${PORT}?user_id=alice`);
    
    ws.on('message', (data) => {
      const message = JSON.parse(data.toString());
      if (message.type === 'connection_ack') {
        // Send invalid message
        ws.send(JSON.stringify({
          from_user_id: 'alice',
          to_user_id: 'bob',
          message: 'Hello'
        }));
      } else if (message.type === 'error') {
        expect(message.error).toBe('Message type is required');
        ws.close();
        done();
      }
    });
  });
});
