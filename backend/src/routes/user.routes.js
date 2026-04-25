const express = require("express");
const router = express.Router();
const { getUserByWallet, updateUser } = require("../controllers/user.controller");
const { protect } = require("../middleware/auth.middleware");

// GET /api/users/:walletAddress
router.get("/:walletAddress", getUserByWallet);

// PATCH /api/users/:walletAddress (auth required)
router.patch("/:walletAddress", protect, updateUser);

module.exports = router;
