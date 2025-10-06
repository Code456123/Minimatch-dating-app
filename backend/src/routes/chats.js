const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const Chat = require('../models/Chat');
const { getChats, getChat, sendMessage, createChat } = require('../controllers/chatController');

// Get all chats for the authenticated user
router.get('/', auth, getChats);

// Get a specific chat
router.get('/:chatId', auth, getChat);

// Get messages for a specific chat (dedicated endpoint)
router.get('/:chatId/messages', auth, async (req, res) => {
  try {
    const userId = req.userId;
    const { chatId } = req.params;

    console.log(`Getting messages for chat ${chatId} requested by user ${userId}`);

    const chat = await Chat.findOne({
      _id: chatId,
      participants: userId
    })
    .populate('messages.sender', 'name _id')
    .select('messages participants');

    if (!chat) {
      console.log('Chat not found or user not a participant');
      return res.status(404).json({
        success: false,
        message: 'Chat not found'
      });
    }

    console.log(`Found ${chat.messages.length} messages in chat ${chatId}`);

    res.json({
      success: true,
      messages: chat.messages,
      chatId: chatId
    });
  } catch (error) {
    console.error('Get messages error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to load messages'
    });
  }
});

// Send a message in a chat
router.post('/:chatId/message', auth, sendMessage);

// Create a new chat (for debugging)
router.post('/create/:userId', auth, async (req, res) => {
  try {
    const currentUserId = req.userId;
    const { userId } = req.params;
    
    console.log(`Manual chat creation request: ${currentUserId} -> ${userId}`);
    
    const chat = await createChat(currentUserId, userId);
    
    res.json({
      success: true,
      message: 'Chat created successfully',
      chatId: chat._id,
      chat
    });
  } catch (error) {
    console.error('Manual chat creation error:', error);
    res.status(500).json({
      success: false,
      message: 'Error creating chat'
    });
  }
});

// Debug endpoint to show all data for a user
router.get('/debug/all', auth, async (req, res) => {
  try {
    const userId = req.userId;
    const Match = require('../models/Match');
    const User = require('../models/User');
    const Chat = require('../models/Chat');
    
    // Get all matches
    const matches = await Match.find({
      $or: [
        { user1: userId },
        { user2: userId }
      ]
    }).populate('user1 user2', 'name email');
    
    // Get all chats
    const chats = await Chat.find({
      participants: userId
    }).populate('participants', 'name email');
    
    // Get user info
    const user = await User.findById(userId).select('name email');
    
    res.json({
      success: true,
      data: {
        user,
        matches: matches.length,
        matchDetails: matches,
        chats: chats.length,
        chatDetails: chats
      }
    });
  } catch (error) {
    console.error('Debug endpoint error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching debug data'
    });
  }
});

module.exports = router;
