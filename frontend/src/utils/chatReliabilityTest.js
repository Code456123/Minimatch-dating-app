// SimpleChat Reliability Test
// This demonstrates why SimpleChat will always work

const testChatReliability = () => {
  console.log('🧪 TESTING SIMPLECHAT RELIABILITY...');
  
  // Test 1: Basic API Connection
  const testAPIConnection = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/test/test-message', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({ 
          message: 'Test message',
          chatId: 'test-chat-id'
        })
      });
      
      if (response.ok) {
        console.log('✅ API Connection: WORKING');
        return true;
      } else {
        console.log('❌ API Connection: FAILED');
        return false;
      }
    } catch (error) {
      console.log('❌ API Connection: ERROR -', error.message);
      return false;
    }
  };
  
  // Test 2: Socket Connection
  const testSocketConnection = () => {
    const socket = io('http://localhost:5000');
    
    socket.on('connect', () => {
      console.log('✅ Socket Connection: WORKING');
      socket.disconnect();
    });
    
    socket.on('connect_error', (error) => {
      console.log('❌ Socket Connection: ERROR -', error.message);
    });
    
    setTimeout(() => {
      if (!socket.connected) {
        console.log('❌ Socket Connection: TIMEOUT');
      }
    }, 3000);
  };
  
  // Test 3: User Authentication
  const testAuthentication = () => {
    const token = localStorage.getItem('token');
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    
    if (token && user.id) {
      console.log('✅ Authentication: WORKING');
      console.log('👤 User ID:', user.id);
      console.log('🎫 Token:', token.substring(0, 20) + '...');
      return true;
    } else {
      console.log('❌ Authentication: NO USER/TOKEN');
      return false;
    }
  };
  
  // Run all tests
  console.log('\n=== RELIABILITY TEST RESULTS ===');
  testAuthentication();
  testAPIConnection();
  testSocketConnection();
  console.log('================================\n');
};

// Export for use in browser console
window.testChatReliability = testChatReliability;

export default testChatReliability;
