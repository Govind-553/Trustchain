const mongoose = require("mongoose");

const TradeSchema = new mongoose.Schema(
  {
    tradeId: {
      type: String,
      unique: true,
      required: true,
      index: true,
    },
    buyer: {
      type: String,
      required: true,
      lowercase: true,
    },
    seller: {
      type: String,
      required: true,
      lowercase: true,
    },
    amount: {
      type: String,
      required: true,
    },
    currency: {
      type: String,
      default: "MATIC",
    },
    status: {
      type: String,
      enum: ["PENDING", "ACTIVE", "COMPLETED", "DISPUTED", "REFUNDED"],
      default: "PENDING",
    },
    riskScore: {
      type: Number,
      default: 0,
    },
    txHash: {
      type: String,
    },
  },
  {
    timestamps: true, // automatically manages createdAt and updatedAt
  }
);

module.exports = mongoose.model("Trade", TradeSchema);
