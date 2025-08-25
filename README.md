
# Real-Time Chat System

A simplified real-time chat system built with Node.js, Express, and WebSocket using the `ws` library. This system provides real-time messaging capabilities with in-memory storage and comprehensive testing.

## Features

- **Real-time messaging** using WebSocket connections
- **REST API** for message history and conversations
- **In-memory storage** (no database required)
- **Message validation** with proper error handling
- **Typing indicators** for enhanced user experience
- **Multiple connections** per user support
- **Comprehensive testing** with Jest and Supertest
- **Client test interface** for manual testing

## Architecture

### WebSocket Server
- Clients connect with `user_id` query parameter: `ws://HOST:PORT?user_id=<user_id>`
- In-memory mapping of `user_id` => Set of WebSocket connections
- Supports multiple connections per user
- Real-time message delivery and typing indicators

### Message Schema
```json
{
  "type": "message|typing|typing_stop",
  "from_user_id": "string",
  "to_user_id": "string",
  "message": "string" // required only for type: "message"
}
```

### REST API Endpoints
- `GET /api/messages/:user1_id/:user2_id` - Get conversation between two users
- `POST /api/messages` - Send a message via REST API
- `GET /api/conversations/:user_id` - Get all conversations for a user
- `GET /health` - Health check endpoint



## Installation

1. Clone or download the project
2. Navigate to the project directory
3. Install dependencies:

```bash
npm install
```

## Usage

### Starting the Server

```bash
# Production mode
npm start

# Development mode (with nodemon)
npm run dev
```

The server will start on port 3000 by default. You can access:
- WebSocket server: `ws://localhost:3000?user_id=<your_user_id>`
- Test client: `http://localhost:3000`
- Health check: `http://localhost:3000/health`

### Testing

```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch
```

### Using the Test Client

1. Open `http://localhost:3000` in your browser
2. The page shows two chat clients side by side
3. Enter user IDs (default: alice and bob)
4. Click "Connect" to establish WebSocket connections
5. Type messages and see real-time communication
6. Observe typing indicators when users are typing
7. Use "Load Conversations" and "Load Chat History" to test REST API

## WebSocket Usage

### Connecting
```javascript
const ws = new WebSocket('ws://localhost:3000?user_id=alice');
```

### Sending Messages
```javascript
// Send a chat message
ws.send(JSON.stringify({
  type: 'message',
  from_user_id: 'alice',
  to_user_id: 'bob',
  message: 'Hello Bob!'
}));

// Send typing indicator
ws.send(JSON.stringify({
  type: 'typing',
  from_user_id: 'alice',
  to_user_id: 'bob'
}));

// Stop typing indicator
ws.send(JSON.stringify({
  type: 'typing_stop',
  from_user_id: 'alice',
  to_user_id: 'bob'
}));
```

### Receiving Messages
```javascript
ws.onmessage = (event) => {
  const message = JSON.parse(event.data);
  
  switch (message.type) {
    case 'connection_ack':
      console.log('Connected as:', message.user_id);
      break;
    case 'message':
      console.log('Received message:', message.message);
      break;
    case 'typing':
      console.log(message.from_user_id, 'is typing...');
      break;
    case 'typing_stop':
      console.log(message.from_user_id, 'stopped typing');
      break;
    case 'error':
      console.error('Error:', message.error);
      break;
  }
};
```

## REST API Usage

### Get Conversation
```bash
curl "http://localhost:3000/api/messages/alice/bob"
```

### Send Message via REST
```bash
curl -X POST "http://localhost:3000/api/messages" \
  -H "Content-Type: application/json" \
  -d '{
    "type": "message",
    "from_user_id": "alice",
    "to_user_id": "bob",
    "message": "Hello via REST API!"
  }'
```

### Get User Conversations
```bash
curl "http://localhost:3000/api/conversations/alice"
```

## Error Handling

The system includes comprehensive error handling:

- **Connection errors**: Invalid user_id, connection failures
- **Message validation**: Missing required fields, invalid types
- **WebSocket errors**: Connection drops, invalid JSON
- **API errors**: Malformed requests, server errors

Common error messages:
- "Message type is required"
- "from_user_id is required"
- "to_user_id is required"
- "message content is required for message type"
- "Cannot send message to yourself"

## Testing Coverage

The project includes comprehensive tests:

### Unit Tests
- Message validation logic
- Message store operations
- Time utility functions

### Integration Tests
- REST API endpoints
- WebSocket connections and messaging
- Error handling scenarios

Run tests with coverage:
```bash
npm test
```




