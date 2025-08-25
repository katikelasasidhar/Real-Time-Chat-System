
const express = require('express');
const http = require('http');
const cors = require('cors');
const path = require('path');
const { initializeWebSocketServer } = require('./wsServer');
const messagesRouter = require('./routes/messages');

const app = express();
const server = http.createServer(app);

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '../')));

// Routes
app.use('/api', messagesRouter);

// Serve client test page
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, '../client_test.html'));
});

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

// Initialize WebSocket server
initializeWebSocketServer(server);

const PORT = process.env.PORT || 3000;

server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  console.log(`WebSocket server ready at ws://localhost:${PORT}`);
  console.log(`Test client available at http://localhost:${PORT}`);
});

module.exports = { app, server };
