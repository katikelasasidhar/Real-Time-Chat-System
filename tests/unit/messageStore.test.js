
const { MessageStore } = require('../../src/store/messageStore');

describe('MessageStore', () => {
  let store;

  beforeEach(() => {
    store = new MessageStore();
  });

  test('should add message correctly', () => {
    const message = store.addMessage('alice', 'bob', 'Hello Bob');
    
    expect(message.id).toBe(1);
    expect(message.from_user_id).toBe('alice');
    expect(message.to_user_id).toBe('bob');
    expect(message.message).toBe('Hello Bob');
    expect(message.timestamp).toBeDefined();
  });

  test('should increment message IDs', () => {
    const msg1 = store.addMessage('alice', 'bob', 'First message');
    const msg2 = store.addMessage('bob', 'alice', 'Second message');
    
    expect(msg1.id).toBe(1);
    expect(msg2.id).toBe(2);
  });

  test('should get conversation between two users', () => {
    store.addMessage('alice', 'bob', 'Hello Bob');
    store.addMessage('bob', 'alice', 'Hi Alice');
    store.addMessage('alice', 'charlie', 'Hello Charlie');
    
    const conversation = store.getConversation('alice', 'bob');
    
    expect(conversation).toHaveLength(2);
    expect(conversation[0].message).toBe('Hello Bob');
    expect(conversation[1].message).toBe('Hi Alice');
  });

  test('should get user conversations', () => {
    store.addMessage('alice', 'bob', 'Hello Bob');
    store.addMessage('alice', 'charlie', 'Hello Charlie');
    store.addMessage('bob', 'alice', 'Hi Alice');
    
    const conversations = store.getUserConversations('alice');
    
    expect(conversations).toHaveLength(2);
    expect(conversations.map(c => c.partner_user_id)).toContain('bob');
    expect(conversations.map(c => c.partner_user_id)).toContain('charlie');
  });

  test('should clear messages', () => {
    store.addMessage('alice', 'bob', 'Hello');
    expect(store.getMessageCount()).toBe(1);
    
    store.clearMessages();
    expect(store.getMessageCount()).toBe(0);
    expect(store.getAllMessages()).toHaveLength(0);
  });

  test('should handle pagination in getConversation', () => {
    // Add multiple messages
    for (let i = 1; i <= 10; i++) {
      store.addMessage('alice', 'bob', `Message ${i}`);
    }
    
    const firstPage = store.getConversation('alice', 'bob', 5, 0);
    const secondPage = store.getConversation('alice', 'bob', 5, 5);
    
    expect(firstPage).toHaveLength(5);
    expect(secondPage).toHaveLength(5);
    expect(firstPage[0].message).toBe('Message 1');
    expect(secondPage[0].message).toBe('Message 6');
  });
});
