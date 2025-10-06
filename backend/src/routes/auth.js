const express = require("express");
const router = express.Router();
const authController = require("../controllers/authController");
const auth = require("../middleware/auth");
const { validateRegister, validateLogin } = require("../middleware/validation");

router.post("/register", validateRegister, authController.register);
router.post("/login", validateLogin, authController.login);
router.get("/me", auth, authController.getMe);

// Debug route to create test users
router.post("/create-test-users", async (req, res) => {
  try {
    const User = require("../models/User");
    const bcrypt = require("bcryptjs");
    
    const testUsers = [
      {
        name: "Alice Johnson",
        email: "alice@test.com",
        password: await bcrypt.hash("password123", 12),
        age: 25,
        bio: "Love hiking and photography",
        interests: ["hiking", "photography", "travel"]
      },
      {
        name: "Bob Smith",
        email: "bob@test.com", 
        password: await bcrypt.hash("password123", 12),
        age: 28,
        bio: "Software developer and music lover",
        interests: ["coding", "music", "gaming"]
      },
      {
        name: "Carol Davis",
        email: "carol@test.com",
        password: await bcrypt.hash("password123", 12),
        age: 26,
        bio: "Artist and coffee enthusiast",
        interests: ["art", "coffee", "books"]
      }
    ];
    
    // Delete existing test users
    await User.deleteMany({ email: { $in: testUsers.map(u => u.email) } });
    
    // Create new test users
    const createdUsers = await User.insertMany(testUsers);
    
    res.json({
      success: true,
      message: "Test users created",
      users: createdUsers.map(u => ({ id: u._id, name: u.name, email: u.email }))
    });
  } catch (error) {
    console.error("Error creating test users:", error);
    res.status(500).json({
      success: false,
      message: "Error creating test users"
    });
  }
});

module.exports = router;