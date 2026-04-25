const express = require("express");
const router = express.Router();
const axios = require("axios");

const AI_LAYER_URL = process.env.AI_LAYER_URL || "http://localhost:8000";

// Proxy helper
const proxyRequest = async (method, path, data, res) => {
  try {
    const response = await axios({
      method,
      url: `${AI_LAYER_URL}${path}`,
      data,
      timeout: 15000,
    });
    res.json(response.data);
  } catch (error) {
    if (error.response) {
      res.status(error.response.status).json(error.response.data);
    } else {
      console.error("AI layer proxy error:", error.message);
      res.status(503).json({ message: "AI layer unavailable", error: error.message });
    }
  }
};

// GET /api/ai/score/:wallet → AI_LAYER_URL/score/:wallet
router.get("/score/:wallet", async (req, res) => {
  await proxyRequest("get", `/score/${req.params.wallet}`, null, res);
});

// POST /api/ai/risk → AI_LAYER_URL/risk
router.post("/risk", async (req, res) => {
  await proxyRequest("post", "/risk", req.body, res);
});

// POST /api/ai/dispute → AI_LAYER_URL/dispute
router.post("/dispute", async (req, res) => {
  await proxyRequest("post", "/dispute", req.body, res);
});

module.exports = router;
