const Trade = require("../models/Trade");
const User = require("../models/User");
const { v4: uuidv4 } = require("uuid");

/**
 * POST /api/trades
 * Create a new trade record in DB after on-chain tx
 */
const createTrade = async (req, res) => {
  try {
    const { seller, amount, currency, txHash, riskScore } = req.body;
    const buyer = req.user.walletAddress;

    const tradeId = uuidv4();

    const trade = new Trade({
      tradeId,
      buyer: buyer.toLowerCase(),
      seller: seller.toLowerCase(),
      amount,
      currency: currency || "MATIC",
      status: "ACTIVE",
      txHash,
      riskScore: riskScore || 0,
    });

    await trade.save();

    // Increment totalTrades for both parties
    await User.findOneAndUpdate(
      { walletAddress: buyer.toLowerCase() },
      { $inc: { totalTrades: 1 } },
      { upsert: true }
    );
    await User.findOneAndUpdate(
      { walletAddress: seller.toLowerCase() },
      { $inc: { totalTrades: 1 } },
      { upsert: true }
    );

    res.status(201).json({ message: "Trade created", trade });
  } catch (error) {
    console.error("Create trade error:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

/**
 * GET /api/trades/:tradeId
 * Fetch a single trade by tradeId
 */
const getTradeById = async (req, res) => {
  try {
    const trade = await Trade.findOne({ tradeId: req.params.tradeId });
    if (!trade) {
      return res.status(404).json({ message: "Trade not found" });
    }
    res.json(trade);
  } catch (error) {
    console.error("Get trade error:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

/**
 * GET /api/trades/user/:walletAddress
 * Fetch all trades for a wallet (as buyer or seller)
 */
const getTradesByWallet = async (req, res) => {
  try {
    const wallet = req.params.walletAddress.toLowerCase();
    const trades = await Trade.find({
      $or: [{ buyer: wallet }, { seller: wallet }],
    }).sort({ createdAt: -1 });

    res.json(trades);
  } catch (error) {
    console.error("Get trades by wallet error:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

/**
 * PATCH /api/trades/:tradeId/status
 * Update trade status and optionally txHash
 */
const updateTradeStatus = async (req, res) => {
  try {
    const { status, txHash } = req.body;
    const validStatuses = ["PENDING", "ACTIVE", "COMPLETED", "DISPUTED", "REFUNDED"];

    if (!validStatuses.includes(status)) {
      return res.status(400).json({ message: "Invalid status" });
    }

    const trade = await Trade.findOne({ tradeId: req.params.tradeId });
    if (!trade) {
      return res.status(404).json({ message: "Trade not found" });
    }

    // Only buyer can update their own trades
    if (
      trade.buyer !== req.user.walletAddress.toLowerCase() &&
      req.user.walletAddress.toLowerCase() !== process.env.ADMIN_WALLET
    ) {
      return res.status(403).json({ message: "Not authorised to update this trade" });
    }

    trade.status = status;
    if (txHash) trade.txHash = txHash;
    await trade.save();

    // Update user stats on completion or refund
    if (status === "COMPLETED") {
      await User.findOneAndUpdate(
        { walletAddress: trade.buyer },
        { $inc: { successfulTrades: 1 } }
      );
      await User.findOneAndUpdate(
        { walletAddress: trade.seller },
        { $inc: { successfulTrades: 1 } }
      );
    } else if (status === "DISPUTED") {
      await User.findOneAndUpdate(
        { walletAddress: trade.seller },
        { $inc: { disputes: 1 } }
      );
    }

    res.json({ message: "Trade status updated", trade });
  } catch (error) {
    console.error("Update trade status error:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

module.exports = { createTrade, getTradeById, getTradesByWallet, updateTradeStatus };
