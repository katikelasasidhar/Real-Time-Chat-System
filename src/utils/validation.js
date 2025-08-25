
function validateMessage(message) {
  if (!message || typeof message !== 'object') {
    return { isValid: false, error: 'Message must be an object' };
  }

  // Check required fields
  if (!message.type) {
    return { isValid: false, error: 'Message type is required' };
  }

  if (!message.from_user_id) {
    return { isValid: false, error: 'from_user_id is required' };
  }

  if (!message.to_user_id) {
    return { isValid: false, error: 'to_user_id is required' };
  }

  // Validate type
  const validTypes = ['message', 'typing', 'typing_stop'];
  if (!validTypes.includes(message.type)) {
    return { isValid: false, error: `Invalid message type. Must be one of: ${validTypes.join(', ')}` };
  }

  // Validate user IDs are strings
  if (typeof message.from_user_id !== 'string') {
    return { isValid: false, error: 'from_user_id must be a string' };
  }

  if (typeof message.to_user_id !== 'string') {
    return { isValid: false, error: 'to_user_id must be a string' };
  }

  // For message type, validate message content
  if (message.type === 'message') {
    if (!message.message) {
      return { isValid: false, error: 'message content is required for message type' };
    }
    if (typeof message.message !== 'string') {
      return { isValid: false, error: 'message content must be a string' };
    }
    if (message.message.trim().length === 0) {
      return { isValid: false, error: 'message content cannot be empty' };
    }
  }

  // Users cannot send messages to themselves
  if (message.from_user_id === message.to_user_id) {
    return { isValid: false, error: 'Cannot send message to yourself' };
  }

  return { isValid: true };
}

module.exports = { validateMessage };
