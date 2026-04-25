const express = require("express");
const router = express.Router();
const {
  createTrade,
  getTradeById,
  getTradesByWallet,
  updateTradeStatus,
} = require("../controllers/trade.controller");
const { protect } = require("../middleware/auth.middleware");

// POST /api/trades — create trade (auth required)
router.post("/", protect, createTrade);

// GET /api/trades/user/:walletAddress — all trades for a wallet
router.get("/user/:walletAddress", getTradesByWallet);

// GET /api/trades/:tradeId — single trade
router.get("/:tradeId", getTradeById);

// PATCH /api/trades/:tradeId/status — update status (auth required)
router.patch("/:tradeId/status", protect, updateTradeStatus);

module.exports = router;
