const User = require("../models/User");
const path = require("path");
const fs = require("fs");

exports.getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.userId);
    if (!user) {
      return res.status(404).json({ 
        success: false,
        message: "User not found" 
      });
    }
    
    res.json({
      success: true,
      user
    });
  } catch (error) {
    console.error("Get profile error:", error);
    res.status(500).json({ 
      success: false,
      message: "Server error" 
    });
  }
};

exports.updateProfile = async (req, res) => {
  try {
    const updates = req.body;
    const allowedUpdates = ['name', 'age', 'bio', 'interests', 'location', 'profilePicture', 'preferences'];
    const filteredUpdates = {};
    
    Object.keys(updates).forEach(key => {
      if (allowedUpdates.includes(key)) {
        filteredUpdates[key] = updates[key];
      }
    });
    
    const user = await User.findByIdAndUpdate(
      req.userId,
      filteredUpdates,
      { new: true, runValidators: true }
    );
    
    if (!user) {
      return res.status(404).json({ 
        success: false,
        message: "User not found" 
      });
    }
    
    res.json({
      success: true,
      message: "Profile updated successfully",
      user
    });
  } catch (error) {
    console.error("Update profile error:", error);
    res.status(500).json({ 
      success: false,
      message: "Server error" 
    });
  }
};

exports.uploadPhoto = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "No file uploaded"
      });
    }

    const user = await User.findById(req.userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found"
      });
    }

    // Create photo URL
    const photoUrl = `/uploads/${req.file.filename}`;
    
    // Check if this is the first photo (make it main)
    const isFirstPhoto = user.photos.length === 0;
    
    // Add photo to user's photos array
    user.photos.push({
      url: photoUrl,
      isMain: isFirstPhoto,
      uploadedAt: new Date()
    });

    // If this is the first photo, also set it as profile picture
    if (isFirstPhoto) {
      user.profilePicture = photoUrl;
    }

    await user.save();

    res.json({
      success: true,
      message: "Photo uploaded successfully",
      photo: {
        url: photoUrl,
        isMain: isFirstPhoto
      }
    });
  } catch (error) {
    console.error("Upload photo error:", error);
    res.status(500).json({
      success: false,
      message: "Server error"
    });
  }
};

exports.deletePhoto = async (req, res) => {
  try {
    const { photoId } = req.params;
    const user = await User.findById(req.userId);
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found"
      });
    }

    const photoIndex = user.photos.findIndex(photo => photo._id.toString() === photoId);
    
    if (photoIndex === -1) {
      return res.status(404).json({
        success: false,
        message: "Photo not found"
      });
    }

    const photo = user.photos[photoIndex];
    
    // Delete file from filesystem
    const filePath = path.join(__dirname, '../../uploads', path.basename(photo.url));
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }

    // Remove from user's photos array
    user.photos.splice(photoIndex, 1);

    // If this was the main photo, set another photo as main (if available)
    if (photo.isMain && user.photos.length > 0) {
      user.photos[0].isMain = true;
      user.profilePicture = user.photos[0].url;
    } else if (photo.isMain) {
      user.profilePicture = null;
    }

    await user.save();

    res.json({
      success: true,
      message: "Photo deleted successfully"
    });
  } catch (error) {
    console.error("Delete photo error:", error);
    res.status(500).json({
      success: false,
      message: "Server error"
    });
  }
};

exports.setMainPhoto = async (req, res) => {
  try {
    const { photoId } = req.params;
    const user = await User.findById(req.userId);
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found"
      });
    }

    const photo = user.photos.find(photo => photo._id.toString() === photoId);
    
    if (!photo) {
      return res.status(404).json({
        success: false,
        message: "Photo not found"
      });
    }

    // Reset all photos to not main
    user.photos.forEach(p => p.isMain = false);
    
    // Set selected photo as main
    photo.isMain = true;
    user.profilePicture = photo.url;

    await user.save();

    res.json({
      success: true,
      message: "Main photo updated successfully"
    });
  } catch (error) {
    console.error("Set main photo error:", error);
    res.status(500).json({
      success: false,
      message: "Server error"
    });
  }
};

exports.getUserById = async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select('-password');
    if (!user) {
      return res.status(404).json({ 
        success: false,
        message: "User not found" 
      });
    }
    
    res.json({
      success: true,
      user
    });
  } catch (error) {
    console.error("Get user error:", error);
    res.status(500).json({ 
      success: false,
      message: "Server error" 
    });
  }
};