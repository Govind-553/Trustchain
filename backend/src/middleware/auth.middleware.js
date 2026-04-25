const { auth } = require("../config/auth");

/**
 * protect middleware — validates BetterAuth session
 */
const protect = async (req, res, next) => {
  try {
    const session = await auth.api.getSession({
      headers: req.headers
    });

    if (!session) {
      return res.status(401).json({ message: "Unauthorised: No active session" });
    }

    req.user = session.user;
    next();
  } catch (error) {
    console.error("Auth middleware error:", error);
    res.status(500).json({ message: "Server error in auth middleware" });
  }
};

/**
 * adminOnly middleware
 */
const adminOnly = (req, res, next) => {
  const adminWallet = process.env.ADMIN_WALLET?.toLowerCase();
  if (req.user.walletAddress?.toLowerCase() !== adminWallet) {
    return res.status(403).json({ message: "Admin access required" });
  }
  next();
};

module.exports = { protect, adminOnly };
