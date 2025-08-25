
const request = require('supertest');
const { app } = require('../../src/index');
const { messageStore } = require('../../src/store/messageStore');

describe('API Integration Tests', () => {
  beforeEach(() => {
    messageStore.clearMessages();
  });

  describe('POST /api/messages', () => {
    test('should send message successfully', async () => {
      const message = {
        type: 'message',
        from_user_id: 'alice',
        to_user_id: 'bob',
        message: 'Hello Bob!'
      };

      const response = await request(app)
        .post('/api/messages')
        .send(message)
        .expect(201);

      expect(response.body.success).toBe(true);
      expect(response.body.message.from_user_id).toBe('alice');
      expect(response.body.message.to_user_id).toBe('bob');
      expect(response.body.message.message).toBe('Hello Bob!');
    });

    test('should reject invalid message', async () => {
      const message = {
        from_user_id: 'alice',
        to_user_id: 'bob',
        message: 'Hello Bob!'
      };

      const response = await request(app)
        .post('/api/messages')
        .send(message)
        .expect(400);

      expect(response.body.error).toBe('Message type is required');
    });

    test('should reject non-message types', async () => {
      const message = {
        type: 'typing',
        from_user_id: 'alice',
        to_user_id: 'bob'
      };

      const response = await request(app)
        .post('/api/messages')
        .send(message)
        .expect(400);

      expect(response.body.error).toBe('Only message type is supported via REST API');
    });
  });

  describe('GET /api/messages/:user1_id/:user2_id', () => {
    beforeEach(() => {
      messageStore.addMessage('alice', 'bob', 'Hello Bob');
      messageStore.addMessage('bob', 'alice', 'Hi Alice');
      messageStore.addMessage('alice', 'charlie', 'Hello Charlie');
    });

    test('should get conversation between two users', async () => {
      const response = await request(app)
        .get('/api/messages/alice/bob')
        .expect(200);

      expect(response.body.messages).toHaveLength(2);
      expect(response.body.user1_id).toBe('alice');
      expect(response.body.user2_id).toBe('bob');
    });

    test('should handle pagination', async () => {
      const response = await request(app)
        .get('/api/messages/alice/bob?limit=1&offset=0')
        .expect(200);

      expect(response.body.messages).toHaveLength(1);
    });

    test('should return empty array for non-existent conversation', async () => {
      const response = await request(app)
        .get('/api/messages/alice/david')
        .expect(200);

      expect(response.body.messages).toHaveLength(0);
    });
  });

  describe('GET /api/conversations/:user_id', () => {
    beforeEach(() => {
      messageStore.addMessage('alice', 'bob', 'Hello Bob');
      messageStore.addMessage('alice', 'charlie', 'Hello Charlie');
      messageStore.addMessage('bob', 'alice', 'Hi Alice');
    });

    test('should get all conversations for a user', async () => {
      const response = await request(app)
        .get('/api/conversations/alice')
        .expect(200);

      expect(response.body.user_id).toBe('alice');
      expect(response.body.conversations).toHaveLength(2);
      
      const partnerIds = response.body.conversations.map(c => c.partner_user_id);
      expect(partnerIds).toContain('bob');
      expect(partnerIds).toContain('charlie');
    });

    test('should return empty array for user with no conversations', async () => {
      const response = await request(app)
        .get('/api/conversations/david')
        .expect(200);

      expect(response.body.conversations).toHaveLength(0);
    });
  });

  describe('GET /health', () => {
    test('should return health status', async () => {
      const response = await request(app)
        .get('/health')
        .expect(200);

      expect(response.body.status).toBe('OK');
      expect(response.body.timestamp).toBeDefined();
    });
  });
});
