const User = require("../models/User");

/**
 * GET /api/users/:walletAddress
 * Get a user profile by wallet address
 */
const getUserByWallet = async (req, res) => {
  try {
    const wallet = req.params.walletAddress.toLowerCase();
    let user = await User.findOne({ walletAddress: wallet });

    if (!user) {
      // Return default profile for unknown wallets
      return res.json({
        walletAddress: wallet,
        trustScore: 50,
        totalTrades: 0,
        successfulTrades: 0,
        disputes: 0,
        username: null,
        createdAt: null,
      });
    }

    res.json(user);
  } catch (error) {
    console.error("Get user error:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

/**
 * PATCH /api/users/:walletAddress
 * Update user profile (username, email) — only the user themselves
 */
const updateUser = async (req, res) => {
  try {
    const wallet = req.params.walletAddress.toLowerCase();

    // Guard: only the authenticated user can update their own profile
    if (req.user.walletAddress.toLowerCase() !== wallet) {
      return res.status(403).json({ message: "Not authorised" });
    }

    const { username, email } = req.body;

    const user = await User.findOneAndUpdate(
      { walletAddress: wallet },
      { username, email },
      { new: true, upsert: true }
    );

    res.json({ message: "Profile updated", user });
  } catch (error) {
    console.error("Update user error:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

module.exports = { getUserByWallet, updateUser };
