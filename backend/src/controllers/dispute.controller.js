const Dispute = require("../models/Dispute");
const Trade = require("../models/Trade");
const User = require("../models/User");
const axios = require("axios");

/**
 * POST /api/disputes
 * Raise a dispute for a trade; also calls AI layer for analysis
 */
const createDispute = async (req, res) => {
  try {
    const { tradeId, reason, evidence } = req.body;
    const raisedBy = req.user.walletAddress.toLowerCase();

    const trade = await Trade.findOne({ tradeId });
    if (!trade) {
      return res.status(404).json({ message: "Trade not found" });
    }

    if (trade.buyer !== raisedBy) {
      return res.status(403).json({ message: "Only the buyer can raise a dispute" });
    }

    if (trade.status !== "ACTIVE" && trade.status !== "DISPUTED") {
      return res.status(400).json({ message: "Trade cannot be disputed in current state" });
    }

    // Fetch trust scores for AI analysis
    let buyerScore = 50;
    let sellerScore = 50;
    try {
      const buyerUser = await User.findOne({ walletAddress: trade.buyer });
      const sellerUser = await User.findOne({ walletAddress: trade.seller });
      if (buyerUser) buyerScore = buyerUser.trustScore;
      if (sellerUser) sellerScore = sellerUser.trustScore;
    } catch (_) {}

    // Call AI layer for dispute recommendation
    let aiAnalysis = "Awaiting AI analysis";
    try {
      const aiResponse = await axios.post(
        `${process.env.AI_LAYER_URL}/dispute`,
        {
          tradeId,
          reason,
          evidence: evidence || [],
          buyerScore,
          sellerScore,
        },
        { timeout: 10000 }
      );
      aiAnalysis = `Recommendation: ${aiResponse.data.recommendation}. ${aiResponse.data.summary}`;
    } catch (aiError) {
      console.warn("AI layer unavailable:", aiError.message);
    }

    const dispute = new Dispute({
      trade: trade._id,
      raisedBy,
      reason,
      evidence: evidence || [],
      aiAnalysis,
    });

    await dispute.save();

    // Update trade status to DISPUTED
    trade.status = "DISPUTED";
    await trade.save();

    res.status(201).json({ message: "Dispute raised", dispute });
  } catch (error) {
    console.error("Create dispute error:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

/**
 * GET /api/disputes/:tradeId
 * Get dispute for a specific trade
 */
const getDisputeByTrade = async (req, res) => {
  try {
    const trade = await Trade.findOne({ tradeId: req.params.tradeId });
    if (!trade) {
      return res.status(404).json({ message: "Trade not found" });
    }

    const dispute = await Dispute.findOne({ trade: trade._id }).populate("trade");
    if (!dispute) {
      return res.status(404).json({ message: "No dispute found for this trade" });
    }

    res.json(dispute);
  } catch (error) {
    console.error("Get dispute error:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

/**
 * PATCH /api/disputes/:tradeId/resolve
 * Resolve a dispute (admin only)
 */
const resolveDispute = async (req, res) => {
  try {
    const { resolution } = req.body; // "BUYER" or "SELLER"

    if (!["BUYER", "SELLER"].includes(resolution)) {
      return res.status(400).json({ message: "Resolution must be BUYER or SELLER" });
    }

    const trade = await Trade.findOne({ tradeId: req.params.tradeId });
    if (!trade) {
      return res.status(404).json({ message: "Trade not found" });
    }

    const dispute = await Dispute.findOne({ trade: trade._id });
    if (!dispute) {
      return res.status(404).json({ message: "Dispute not found" });
    }

    dispute.resolution = resolution;
    await dispute.save();

    // Update trade status
    trade.status = resolution === "BUYER" ? "REFUNDED" : "COMPLETED";
    await trade.save();

    // Update user stats
    if (resolution === "SELLER") {
      await User.findOneAndUpdate(
        { walletAddress: trade.seller },
        { $inc: { successfulTrades: 1 } }
      );
    }

    res.json({ message: "Dispute resolved", dispute });
  } catch (error) {
    console.error("Resolve dispute error:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

module.exports = { createDispute, getDisputeByTrade, resolveDispute };
