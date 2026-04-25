# 🛡️ TrustChain: Web3 Escrow with Fraud Intelligence

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Build Status](https://img.shields.io/badge/Build-Passing-brightgreen.svg)]()
[![Network: Polygon Mumbai](https://img.shields.io/badge/Network-Polygon_Mumbai-blueviolet.svg)]()

**TrustChain** is a secure, end-to-end P2P escrow platform that leverages decentralized smart contracts and AI-powered fraud detection to ensure every trade is safe, transparent, and verified.

---

## ✨ Key Features

- 🔐 **Smart Contract Escrow**: Funds are locked on-chain until the buyer confirms receipt.
- 🤖 **AI Fraud Intelligence**: Real-time risk analysis for every user based on historical behavior and fraud patterns.
- ⚖️ **Automated Dispute Resolution**: AI-assisted logic provides recommendations for fair dispute outcomes.
- 🏆 **Trust Scores**: Dynamic user trust ratings derived from successful trade history.
- ⚡ **Seamless Web3 UX**: Integrated wallet connection and instant state updates.

---

## 🛠️ Tech Stack

| Component | Technology |
| :--- | :--- |
| **Smart Contracts** | Solidity, Hardhat, Ethers.js |
| **Backend** | Node.js, Express, Mongoose, BetterAuth |
| **Frontend** | React, Tailwind CSS, Vite |
| **AI Layer** | Python, FastAPI, Scikit-learn, MongoDB |
| **Blockchain** | Polygon (Mumbai Testnet) |

---

## 📁 Project Structure

```bash
trustchain/
├── contracts/     # Hardhat project for Solidity contracts
├── backend/       # Express.js API for trade and user management
├── ai-layer/      # FastAPI service for risk scoring and analysis
└── frontend/      # React client with Web3 integration
```

---

## 🚀 Quick Start

### 1. Prerequisites
- [Node.js](https://nodejs.org/) (v18+)
- [Python](https://www.python.org/) (v3.9+)
- [MetaMask](https://metamask.io/) Extension
- [MongoDB](https://www.mongodb.com/) (Local or Atlas)

### 2. Setup

**Clone the repository:**
```bash
git clone https://github.com/yourusername/trustchain.git
cd trustchain
```

**Install Dependencies:**
```bash
# Root
npm install

# Sub-packages
cd backend && npm install
cd ../frontend && npm install
cd ../contracts && npm install
cd ../ai-layer && pip install -r requirements.txt
```

### 3. Environment Variables
Configure the `.env` files in `backend/`, `frontend/`, `contracts/`, and `ai-layer/` using the provided `.env.example` templates.

### 4. Deploy Smart Contract
```bash
cd contracts
npx hardhat run scripts/deploy.js --network mumbai
```
*Note: Copy the deployed contract address to your backend and frontend `.env` files.*

### 5. Run the Project
```bash
# Start Backend (Port 5000)
cd backend && npm run dev

# Start AI Layer (Port 8000)
cd ai-layer && uvicorn main:app --reload

# Start Frontend (Port 5173)
cd frontend && npm run dev
```

---

## 🛡️ Security
TrustChain uses **BetterAuth** for session management and **Express Rate Limit** to prevent DDoS attacks. Smart contracts are designed with standard security patterns to prevent reentrancy and unauthorized access.

## 📄 License
This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---
*Built with ❤️ by the QuadCoders Team*
