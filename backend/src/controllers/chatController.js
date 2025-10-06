const Chat = require('../models/Chat');
const Match = require('../models/Match');
const User = require('../models/User');

// Get all chats for the authenticated user
const getChats = async (req, res) => {
  try {
    const userId = req.userId;
    console.log(`Getting chats for user: ${userId}`);

    const chats = await Chat.find({
      participants: userId,
      isActive: true
    })
    .populate('participants', 'name profilePicture photos')
    .populate('messages.sender', 'name')
    .sort({ lastMessage: -1 });

    console.log(`Found ${chats.length} chats for user ${userId}`);
    chats.forEach(chat => {
      console.log(`Chat ID: ${chat._id}, Participants: ${chat.participants.map(p => p.name).join(', ')}`);
    });

    res.json({
      success: true,
      chats
    });
  } catch (error) {
    console.error('Get chats error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// Get a specific chat
const getChat = async (req, res) => {
  try {
    const userId = req.userId;
    const { chatId } = req.params;

    console.log(`Getting chat ${chatId} for user ${userId}`);

    const chat = await Chat.findOne({
      _id: chatId,
      participants: userId
    })
    .populate('participants', 'name profilePicture photos')
    .populate('messages.sender', 'name');

    console.log('Chat found:', chat ? 'Yes' : 'No');

    if (!chat) {
      console.log('Chat not found or user not a participant');
      return res.status(404).json({
        success: false,
        message: 'Chat not found'
      });
    }

    // Mark messages as read
    chat.messages.forEach(message => {
      if (message.sender.toString() !== userId && !message.isRead) {
        message.isRead = true;
      }
    });

    await chat.save();

    res.json({
      success: true,
      chat
    });
  } catch (error) {
    console.error('Get chat error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// Send a message
const sendMessage = async (req, res) => {
  try {
    const userId = req.userId;
    const { chatId } = req.params;
    const { message } = req.body;

    if (!message || message.trim().length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Message content is required'
      });
    }

    const chat = await Chat.findOne({
      _id: chatId,
      participants: userId
    });

    if (!chat) {
      return res.status(404).json({
        success: false,
        message: 'Chat not found'
      });
    }

    const newMessage = {
      sender: userId,
      message: message.trim(),
      timestamp: new Date(),
      isRead: false
    };

    chat.messages.push(newMessage);
    chat.lastMessage = new Date();
    await chat.save();

    // Populate the sender info for the response
    await chat.populate('messages.sender', 'name');
    const savedMessage = chat.messages[chat.messages.length - 1];

    // Emit to other participants via socket.io
    const io = req.app.get('io');
    const connectedUsers = req.app.get('connectedUsers');
    
    if (io) {
      const otherParticipant = chat.participants.find(p => p.toString() !== userId);
      
      // Emit to the other participant's room
      io.to(otherParticipant.toString()).emit('newMessage', {
        chatId,
        message: savedMessage
      });

      // Check if the other participant is online
      const isRecipientOnline = connectedUsers && connectedUsers.has(otherParticipant.toString());
      
      console.log(`Message sent from ${userId} to ${otherParticipant}, recipient online: ${isRecipientOnline}`);
      
      // If recipient is online, mark as delivered
      if (isRecipientOnline) {
        // You could update the message delivery status here
        io.to(userId).emit('messageDelivered', { 
          messageId: savedMessage._id,
          chatId 
        });
      }
    }

    res.json({
      success: true,
      message: savedMessage
    });
  } catch (error) {
    console.error('Send message error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// Create a new chat (when users match)
const createChat = async (user1Id, user2Id) => {
  try {
    console.log(`Creating chat between users: ${user1Id} and ${user2Id}`);
    
    // Sort user IDs to ensure consistent chat lookup regardless of order
    const sortedUsers = [user1Id, user2Id].sort();
    console.log(`Sorted users for chat: ${sortedUsers}`);
    
    // Check if chat already exists
    const existingChat = await Chat.findOne({
      participants: { $all: sortedUsers },
      $expr: { $eq: [{ $size: "$participants" }, 2] }
    });

    if (existingChat) {
      console.log('Chat already exists:', existingChat._id);
      return existingChat;
    }

    // Create new chat with sorted participants
    const newChat = new Chat({
      participants: sortedUsers,
      messages: [],
      lastMessage: new Date()
    });

    const savedChat = await newChat.save();
    console.log(`Chat created successfully with ID: ${savedChat._id}`);
    console.log(`Chat participants: ${savedChat.participants}`);
    
    // Verify the chat was saved correctly
    const verifyChat = await Chat.findById(savedChat._id);
    console.log(`Verification - Chat found: ${verifyChat ? 'Yes' : 'No'}`);
    
    return savedChat;
  } catch (error) {
    console.error('Create chat error:', error);
    throw error;
  }
};

// Get messages for a specific chat
const getChatMessages = async (req, res) => {
  try {
    const userId = req.userId;
    const { chatId } = req.params;

    console.log(`Getting messages for chat ${chatId} by user ${userId}`);

    const chat = await Chat.findOne({
      _id: chatId,
      participants: userId
    })
    .populate('messages.sender', 'name')
    .select('messages');

    if (!chat) {
      console.log('Chat not found or user not a participant');
      return res.status(404).json({
        success: false,
        message: 'Chat not found'
      });
    }

    res.json({
      success: true,
      messages: chat.messages || []
    });
  } catch (error) {
    console.error('Get chat messages error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

module.exports = {
  getChats,
  getChat,
  getChatMessages,
  sendMessage,
  createChat
};
