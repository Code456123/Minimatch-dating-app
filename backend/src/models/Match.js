const mongoose = require("mongoose");

const matchSchema = new mongoose.Schema({
  user1: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true
  },
  user2: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true
  },
  status: {
    type: String,
    enum: ["liked", "passed", "matched"],
    default: "liked"
  },
  matchedAt: {
    type: Date
  }
}, {
  timestamps: true
});

// Compound index to prevent duplicate interactions
matchSchema.index({ user1: 1, user2: 1 }, { unique: true });

module.exports = mongoose.model("Match", matchSchema);