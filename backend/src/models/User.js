const mongoose = require("mongoose");

const UserSchema = new mongoose.Schema({
  walletAddress: {
    type: String,
    unique: true,
    lowercase: true,
    required: true,
    index: true,
  },
  email: {
    type: String,
    sparse: true,
    unique: true,
    lowercase: true,
  },
  username: {
    type: String,
    trim: true,
  },
  trustScore: {
    type: Number,
    default: 50,
    min: 0,
    max: 100,
  },
  totalTrades: {
    type: Number,
    default: 0,
  },
  successfulTrades: {
    type: Number,
    default: 0,
  },
  disputes: {
    type: Number,
    default: 0,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model("User", UserSchema);
