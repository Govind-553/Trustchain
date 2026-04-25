require("dotenv").config({ path: require("path").resolve(__dirname, "../.env") });
const express = require("express");
const cors = require("cors");
const connectDB = require("./config/db");
const { apiLimiter, authLimiter } = require("./middleware/rateLimit.middleware");
const { auth } = require("./config/auth");
const { toNodeHandler } = require("better-auth/node");

// Route imports
const authRoutes = require("./routes/auth.routes");
const tradeRoutes = require("./routes/trade.routes");
const userRoutes = require("./routes/user.routes");
const disputeRoutes = require("./routes/dispute.routes");
const aiRoutes = require("./routes/ai.routes");

const app = express();
const PORT = process.env.PORT || 5000;

// ─── Middleware ──────────────────────────────────────────────────────────────
app.use(
  cors({
    origin: [
      process.env.FRONTEND_URL || "http://localhost:5173",
      "http://localhost:3000",
    ],
    credentials: true,
  })
);
app.use(express.json({ limit: "10mb" }));

// BetterAuth Handler
// BetterAuth Handler
app.use("/api/auth", toNodeHandler(auth));


// Apply general rate limiter to all API routes
app.use("/api", apiLimiter);

// ─── Routes ──────────────────────────────────────────────────────────────────
app.use("/api/auth/local", authLimiter, authRoutes); // Custom auth routes
app.use("/api/trades", tradeRoutes);
app.use("/api/users", userRoutes);
app.use("/api/disputes", disputeRoutes);
app.use("/api/ai", aiRoutes);

// ─── Health Check ────────────────────────────────────────────────────────────
app.get("/health", (req, res) => {
  res.json({
    status: "ok",
    service: "TrustChain Backend",
    timestamp: new Date().toISOString(),
  });
});

const startServer = async () => {
  await connectDB();
  app.listen(PORT, () => {
    console.log(`🚀 TrustChain backend running on port ${PORT}`);
  });
};

startServer();

module.exports = app;
