const Match = require("../models/Match");
const User = require("../models/User");
const { createChat } = require("./chatController");

exports.getMatches = async (req, res) => {
  try {
    // Get users that haven't been liked or passed by current user
    const existingInteractions = await Match.find({ user1: req.userId });
    const interactedUserIds = existingInteractions.map(match => match.user2.toString());
    
    const users = await User.find({
      _id: { 
        $ne: req.userId,
        $nin: interactedUserIds
      },
      isActive: true
    }).select('-password').limit(10);
    
    res.json({
      success: true,
      matches: users
    });
  } catch (error) {
    console.error("Get matches error:", error);
    res.status(500).json({ 
      success: false,
      message: "Server error" 
    });
  }
};

// Get matched users (mutual matches)
exports.getMatchedUsers = async (req, res) => {
  try {
    const matches = await Match.find({
      $or: [
        { user1: req.userId, status: "matched" },
        { user2: req.userId, status: "matched" }
      ]
    })
    .populate('user1', 'name profilePicture photos age bio')
    .populate('user2', 'name profilePicture photos age bio')
    .sort({ matchedAt: -1 });

    // Extract the other user from each match
    const matchedUsers = matches.map(match => {
      const otherUser = match.user1._id.toString() === req.userId 
        ? match.user2 
        : match.user1;
      return {
        ...otherUser.toObject(),
        matchedAt: match.matchedAt,
        matchId: match._id
      };
    });

    res.json({
      success: true,
      matches: matchedUsers
    });
  } catch (error) {
    console.error("Get matched users error:", error);
    res.status(500).json({ 
      success: false,
      message: "Server error" 
    });
  }
};

exports.likeUser = async (req, res) => {
  try {
    const { userId } = req.params;
    
    if (userId === req.userId) {
      return res.status(400).json({ 
        success: false,
        message: "Cannot like yourself" 
      });
    }
    
    // Check if already interacted
    const existingMatch = await Match.findOne({
      user1: req.userId,
      user2: userId
    });
    
    if (existingMatch) {
      return res.status(400).json({ 
        success: false,
        message: "Already interacted with this user" 
      });
    }
    
    // Create like
    const match = new Match({
      user1: req.userId,
      user2: userId,
      status: "liked"
    });
    
    await match.save();
    
    // Check if it's a mutual match
    const mutualMatch = await Match.findOne({
      user1: userId,
      user2: req.userId,
      status: "liked"
    });
    
    if (mutualMatch) {
      // Update both matches to "matched"
      await Match.updateMany(
        {
          $or: [
            { user1: req.userId, user2: userId },
            { user1: userId, user2: req.userId }
          ]
        },
        { 
          status: "matched",
          matchedAt: new Date()
        }
      );

      // Create a chat for the matched users
      try {
        console.log(`Mutual match detected between ${req.userId} and ${userId}`);
        const chat = await createChat(req.userId, userId);
        console.log(`Chat created for matched users: ${req.userId} and ${userId}, Chat ID: ${chat._id}`);
        
        // Emit match notification via socket.io (if implemented)
        const io = req.app.get('io');
        if (io) {
          console.log(`Emitting match notifications via Socket.IO`);
          io.to(req.userId).emit('newMatch', { userId, chatId: chat._id });
          io.to(userId).emit('newMatch', { userId: req.userId, chatId: chat._id });
        }

        return res.json({
          success: true,
          message: "It's a match! 💕",
          isMatch: true,
          chatId: chat._id
        });
      } catch (chatError) {
        console.error("Error creating chat:", chatError);
        // Still return success for the match, even if chat creation fails
        return res.json({
          success: true,
          message: "It's a match! 💕",
          isMatch: true,
          error: "Chat creation failed"
        });
      }
    }
    
    res.json({
      success: true,
      message: "User liked",
      isMatch: false
    });
  } catch (error) {
    console.error("Like user error:", error);
    res.status(500).json({ 
      success: false,
      message: "Server error" 
    });
  }
};

exports.passUser = async (req, res) => {
  try {
    const { userId } = req.params;
    
    if (userId === req.userId) {
      return res.status(400).json({ 
        success: false,
        message: "Cannot pass yourself" 
      });
    }
    
    // Check if already interacted
    const existingMatch = await Match.findOne({
      user1: req.userId,
      user2: userId
    });
    
    if (existingMatch) {
      return res.status(400).json({ 
        success: false,
        message: "Already interacted with this user" 
      });
    }
    
    const match = new Match({
      user1: req.userId,
      user2: userId,
      status: "passed"
    });
    
    await match.save();
    
    res.json({
      success: true,
      message: "User passed"
    });
  } catch (error) {
    console.error("Pass user error:", error);
    res.status(500).json({ 
      success: false,
      message: "Server error" 
    });
  }
};