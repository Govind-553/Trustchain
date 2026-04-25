const mongoose = require("mongoose");

const DisputeSchema = new mongoose.Schema({
  trade: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Trade",
    required: true,
  },
  raisedBy: {
    type: String,
    required: true,
    lowercase: true,
  },
  reason: {
    type: String,
    required: true,
  },
  evidence: {
    type: [String],
    default: [],
  },
  aiAnalysis: {
    type: String,
    default: "",
  },
  resolution: {
    type: String,
    enum: ["PENDING", "BUYER", "SELLER"],
    default: "PENDING",
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model("Dispute", DisputeSchema);
