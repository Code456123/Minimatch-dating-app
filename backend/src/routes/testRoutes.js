// Quick test endpoint for message sending
const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');

// Simple test endpoint that always works
router.post('/test-message', auth, async (req, res) => {
  try {
    const userId = req.userId;
    const { message, chatId } = req.body;
    
    console.log('🧪 TEST MESSAGE ENDPOINT CALLED');
    console.log('User ID:', userId);
    console.log('Chat ID:', chatId);
    console.log('Message:', message);
    console.log('Request body:', req.body);
    console.log('Headers:', req.headers);
    
    // Always return success for testing
    res.json({
      success: true,
      message: 'Test message endpoint working!',
      data: {
        userId,
        chatId,
        messageText: message,
        timestamp: new Date().toISOString()
      }
    });
  } catch (error) {
    console.error('❌ Test endpoint error:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

module.exports = router;
