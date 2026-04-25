const hre = require("hardhat");

async function main() {
  console.log("🚀 Deploying TrustChainEscrow to:", hre.network.name);

  const [deployer] = await hre.ethers.getSigners();
  console.log("📋 Deploying with account:", deployer.address);

  const balance = await hre.ethers.provider.getBalance(deployer.address);
  console.log("💰 Account balance:", hre.ethers.formatEther(balance), "MATIC");

  const TrustChainEscrow = await hre.ethers.getContractFactory("TrustChainEscrow");
  const escrow = await TrustChainEscrow.deploy();
  await escrow.waitForDeployment();

  const contractAddress = await escrow.getAddress();

  console.log("\n✅ TrustChainEscrow deployed successfully!");
  console.log("📍 Contract Address:", contractAddress);
  console.log("\n⚠️  IMPORTANT: Copy the contract address above and paste it into:");
  console.log("   - backend/.env → CONTRACT_ADDRESS=" + contractAddress);
  console.log("   - frontend/.env → VITE_CONTRACT_ADDRESS=" + contractAddress);
  console.log("\n🔍 Verify on Polygonscan:");
  console.log("   npx hardhat verify --network " + hre.network.name + " " + contractAddress);
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("❌ Deployment failed:", error);
    process.exit(1);
  });
