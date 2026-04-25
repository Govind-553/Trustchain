const express = require("express");
const router = express.Router();
const {
  createDispute,
  getDisputeByTrade,
  resolveDispute,
} = require("../controllers/dispute.controller");
const { protect, adminOnly } = require("../middleware/auth.middleware");

// POST /api/disputes (auth required)
router.post("/", protect, createDispute);

// GET /api/disputes/:tradeId
router.get("/:tradeId", getDisputeByTrade);

// PATCH /api/disputes/:tradeId/resolve (auth + admin)
router.patch("/:tradeId/resolve", protect, adminOnly, resolveDispute);

module.exports = router;
