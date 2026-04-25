const { ethers } = require("ethers");
const fs = require("fs");
const path = require("path");

// Load ABI from compiled artifact (relative to contracts directory)
// In production this should be the ABI JSON file distributed alongside the backend
const ABI_PATH = path.resolve(__dirname, "../../abi/TrustChainEscrow.json");

let CONTRACT_ABI = null;

try {
  if (fs.existsSync(ABI_PATH)) {
    const artifact = JSON.parse(fs.readFileSync(ABI_PATH, "utf8"));
    CONTRACT_ABI = Array.isArray(artifact) ? artifact : artifact.abi;
  }
} catch (err) {
  console.warn("⚠️  Could not load contract ABI:", err.message);
}

const CONTRACT_ADDRESS = process.env.CONTRACT_ADDRESS;
const RPC_URL = process.env.POLYGON_MUMBAI_RPC_URL || process.env.POLYGON_MAINNET_RPC_URL;

/**
 * Get a read-only provider connected to the configured RPC
 */
const getProvider = () => {
  if (!RPC_URL) {
    throw new Error("No RPC URL configured");
  }
  return new ethers.JsonRpcProvider(RPC_URL);
};

/**
 * Get an instance of the escrow contract (read-only)
 */
const getContract = () => {
  if (!CONTRACT_ABI || !CONTRACT_ADDRESS) {
    throw new Error("Contract ABI or address not configured");
  }
  const provider = getProvider();
  return new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, provider);
};

/**
 * Fetch on-chain trade data
 * @param {string} tradeId 
 * @returns {object} On-chain trade struct
 */
const getTradeOnChain = async (tradeId) => {
  try {
    const contract = getContract();
    const trade = await contract.getTrade(tradeId);
    return {
      buyer: trade.buyer,
      seller: trade.seller,
      amount: ethers.formatEther(trade.amount),
      status: Number(trade.status),
      createdAt: Number(trade.createdAt),
      tradeId: trade.tradeId,
    };
  } catch (error) {
    console.error("On-chain getTrade error:", error.message);
    throw error;
  }
};

module.exports = { getProvider, getContract, getTradeOnChain };
