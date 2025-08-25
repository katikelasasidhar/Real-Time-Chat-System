
const { validateMessage } = require('../../src/utils/validation');

describe('Message Validation', () => {
  test('should validate correct message', () => {
    const message = {
      type: 'message',
      from_user_id: 'alice',
      to_user_id: 'bob',
      message: 'Hello World'
    };

    const result = validateMessage(message);
    expect(result.isValid).toBe(true);
  });

  test('should reject message without type', () => {
    const message = {
      from_user_id: 'alice',
      to_user_id: 'bob',
      message: 'Hello World'
    };

    const result = validateMessage(message);
    expect(result.isValid).toBe(false);
    expect(result.error).toBe('Message type is required');
  });

  test('should reject message without from_user_id', () => {
    const message = {
      type: 'message',
      to_user_id: 'bob',
      message: 'Hello World'
    };

    const result = validateMessage(message);
    expect(result.isValid).toBe(false);
    expect(result.error).toBe('from_user_id is required');
  });

  test('should reject message without to_user_id', () => {
    const message = {
      type: 'message',
      from_user_id: 'alice',
      message: 'Hello World'
    };

    const result = validateMessage(message);
    expect(result.isValid).toBe(false);
    expect(result.error).toBe('to_user_id is required');
  });

  test('should reject invalid message type', () => {
    const message = {
      type: 'invalid_type',
      from_user_id: 'alice',
      to_user_id: 'bob',
      message: 'Hello World'
    };

    const result = validateMessage(message);
    expect(result.isValid).toBe(false);
    expect(result.error).toContain('Invalid message type');
  });

  test('should reject message type without message content', () => {
    const message = {
      type: 'message',
      from_user_id: 'alice',
      to_user_id: 'bob'
    };

    const result = validateMessage(message);
    expect(result.isValid).toBe(false);
    expect(result.error).toBe('message content is required for message type');
  });

  test('should reject empty message content', () => {
    const message = {
      type: 'message',
      from_user_id: 'alice',
      to_user_id: 'bob',
      message: '   '
    };

    const result = validateMessage(message);
    expect(result.isValid).toBe(false);
    expect(result.error).toBe('message content cannot be empty');
  });

  test('should reject self-messaging', () => {
    const message = {
      type: 'message',
      from_user_id: 'alice',
      to_user_id: 'alice',
      message: 'Hello myself'
    };

    const result = validateMessage(message);
    expect(result.isValid).toBe(false);
    expect(result.error).toBe('Cannot send message to yourself');
  });

  test('should validate typing indicator', () => {
    const message = {
      type: 'typing',
      from_user_id: 'alice',
      to_user_id: 'bob'
    };

    const result = validateMessage(message);
    expect(result.isValid).toBe(true);
  });

  test('should validate typing stop indicator', () => {
    const message = {
      type: 'typing_stop',
      from_user_id: 'alice',
      to_user_id: 'bob'
    };

    const result = validateMessage(message);
    expect(result.isValid).toBe(true);
  });
});
