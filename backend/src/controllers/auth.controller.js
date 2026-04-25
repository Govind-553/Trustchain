const User = require("../models/User");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");

/**
 * POST /api/auth/register
 * Register a user by wallet address (and optionally email/password)
 */
const register = async (req, res) => {
  try {
    const { walletAddress, email, username, password } = req.body;

    if (!walletAddress) {
      return res.status(400).json({ message: "Wallet address is required" });
    }

    const existingUser = await User.findOne({
      walletAddress: walletAddress.toLowerCase(),
    });
    if (existingUser) {
      return res.status(409).json({ message: "Wallet already registered" });
    }

    let hashedPassword;
    if (password) {
      hashedPassword = await bcrypt.hash(password, 12);
    }

    const user = new User({
      walletAddress: walletAddress.toLowerCase(),
      email: email ? email.toLowerCase() : undefined,
      username,
    });

    await user.save();

    const token = jwt.sign(
      { id: user._id, walletAddress: user.walletAddress },
      process.env.JWT_SECRET || process.env.BETTERAUTH_SECRET,
      { expiresIn: "7d" }
    );

    res.status(201).json({
      message: "User registered successfully",
      token,
      user: {
        id: user._id,
        walletAddress: user.walletAddress,
        username: user.username,
        trustScore: user.trustScore,
      },
    });
  } catch (error) {
    console.error("Register error:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

/**
 * POST /api/auth/login
 * Login by wallet address; returns a JWT
 */
const login = async (req, res) => {
  try {
    const { walletAddress } = req.body;

    if (!walletAddress) {
      return res.status(400).json({ message: "Wallet address is required" });
    }

    let user = await User.findOne({
      walletAddress: walletAddress.toLowerCase(),
    });

    // Auto-create user if not found (wallet-first flow)
    if (!user) {
      user = new User({ walletAddress: walletAddress.toLowerCase() });
      await user.save();
    }

    const token = jwt.sign(
      { id: user._id, walletAddress: user.walletAddress },
      process.env.JWT_SECRET || process.env.BETTERAUTH_SECRET,
      { expiresIn: "7d" }
    );

    res.json({
      message: "Login successful",
      token,
      user: {
        id: user._id,
        walletAddress: user.walletAddress,
        username: user.username,
        trustScore: user.trustScore,
        totalTrades: user.totalTrades,
        successfulTrades: user.successfulTrades,
        disputes: user.disputes,
      },
    });
  } catch (error) {
    console.error("Login error:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

module.exports = { register, login };
