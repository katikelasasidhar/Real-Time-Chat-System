
import autocannon from 'autocannon';
import WebSocket from 'ws';

const PORT = process.env.PORT || 3000;
const BASE_URL = `http://localhost:${PORT}`;
const WS_URL = `ws://localhost:${PORT}`;

console.log('Starting load tests...\n');

// REST API Load Test
async function runRestApiLoadTest() {
  console.log('🚀 Running REST API Load Test...');
  
  const result = await autocannon({
    url: BASE_URL,
    connections: 10,
    pipelining: 1,
    duration: 10,
    requests: [
      {
        method: 'POST',
        path: '/api/messages',
        headers: {
          'content-type': 'application/json'
        },
        body: JSON.stringify({
          from_user_id: 'load_test_user_1',
          to_user_id: 'load_test_user_2',
          message: 'Load test message'
        })
      },
      {
        method: 'GET',
        path: '/api/messages/load_test_user_1/load_test_user_2'
      },
      {
        method: 'GET',
        path: '/api/conversations/load_test_user_1'
      }
    ]
  });

  console.log('REST API Load Test Results:');
  console.log(`- Requests: ${result.requests.total}`);
  console.log(`- Duration: ${result.duration}s`);
  console.log(`- Throughput: ${result.throughput.average} req/sec`);
  console.log(`- Latency: ${result.latency.average}ms average`);
  console.log(`- Errors: ${result.errors}`);
  console.log('');
}

// WebSocket Load Test
async function runWebSocketLoadTest() {
  console.log('🚀 Running WebSocket Load Test...');
  
  const connections = 20;
  const messagesPerConnection = 10;
  const promises = [];
  
  let totalMessages = 0;
  let totalErrors = 0;
  const startTime = Date.now();

  for (let i = 0; i < connections; i++) {
    const promise = new Promise((resolve, reject) => {
      const ws = new WebSocket(`${WS_URL}?user_id=load_test_user_${i}`);
      let messagesSent = 0;
      let messagesReceived = 0;
      
      ws.on('open', () => {
        // Send messages rapidly
        const sendMessage = () => {
          if (messagesSent < messagesPerConnection) {
            ws.send(JSON.stringify({
              type: 'message',
              from_user_id: `load_test_user_${i}`,
              to_user_id: `load_test_user_${(i + 1) % connections}`,
              message: `Load test message ${messagesSent + 1}`
            }));
            messagesSent++;
            setTimeout(sendMessage, 10); // Send every 10ms
          }
        };
        sendMessage();
      });

      ws.on('message', (data) => {
        try {
          const message = JSON.parse(data);
          if (message.type === 'message_sent' || message.type === 'message_received') {
            messagesReceived++;
            totalMessages++;
          }
          
          if (messagesSent >= messagesPerConnection && messagesReceived >= messagesSent) {
            ws.close();
            resolve();
          }
        } catch (error) {
          totalErrors++;
        }
      });

      ws.on('error', (error) => {
        totalErrors++;
        reject(error);
      });

      ws.on('close', () => {
        resolve();
      });

      // Timeout after 30 seconds
      setTimeout(() => {
        if (ws.readyState === WebSocket.OPEN) {
          ws.close();
        }
        resolve();
      }, 30000);
    });
    
    promises.push(promise);
  }

  try {
    await Promise.all(promises);
    const duration = (Date.now() - startTime) / 1000;
    
    console.log('WebSocket Load Test Results:');
    console.log(`- Connections: ${connections}`);
    console.log(`- Messages per connection: ${messagesPerConnection}`);
    console.log(`- Total messages processed: ${totalMessages}`);
    console.log(`- Duration: ${duration.toFixed(2)}s`);
    console.log(`- Throughput: ${(totalMessages / duration).toFixed(2)} messages/sec`);
    console.log(`- Errors: ${totalErrors}`);
    console.log('');
  } catch (error) {
    console.error('WebSocket load test failed:', error);
  }
}

// Memory usage test
function runMemoryTest() {
  console.log('🚀 Running Memory Usage Test...');
  
  const used = process.memoryUsage();
  console.log('Memory Usage:');
  for (let key in used) {
    console.log(`- ${key}: ${Math.round(used[key] / 1024 / 1024 * 100) / 100} MB`);
  }
  console.log('');
}

// Run all tests
async function runAllTests() {
  try {
    console.log(`Testing server at ${BASE_URL}\n`);
    
    // Check if server is running
    try {
      const response = await fetch(`${BASE_URL}/health`);
      if (!response.ok) {
        throw new Error('Server health check failed');
      }
      console.log('✅ Server is running and healthy\n');
    } catch (error) {
      console.error('❌ Server is not running or not healthy');
      console.error('Please start the server with: npm run dev');
      process.exit(1);
    }

    await runRestApiLoadTest();
    await runWebSocketLoadTest();
    runMemoryTest();
    
    console.log('✅ All load tests completed successfully!');
  } catch (error) {
    console.error('❌ Load tests failed:', error);
    process.exit(1);
  }
}

// Run tests if this file is executed directly
if (import.meta.url === `file://${process.argv[1]}`) {
  runAllTests();
}

export { runRestApiLoadTest, runWebSocketLoadTest, runMemoryTest };
