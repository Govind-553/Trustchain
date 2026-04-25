import { ethers } from 'ethers';
import abi from '../abi/TrustChainEscrow.json';

const CONTRACT_ADDRESS = import.meta.env.VITE_CONTRACT_ADDRESS;

export const contractService = {
  getContract: (signerOrProvider) => {
    return new ethers.Contract(CONTRACT_ADDRESS, abi.abi, signerOrProvider);
  },

  createTrade: async (signer, tradeId, sellerAddress, amountInMATIC) => {
    const contract = new ethers.Contract(CONTRACT_ADDRESS, abi.abi, signer);
    const tx = await contract.createTrade(
      tradeId, 
      sellerAddress, 
      { value: ethers.parseEther(amountInMATIC.toString()) }
    );
    return await tx.wait();
  },

  releaseFunds: async (signer, tradeId) => {
    const contract = new ethers.Contract(CONTRACT_ADDRESS, abi.abi, signer);
    const tx = await contract.releaseFunds(tradeId);
    return await tx.wait();
  },

  raiseDispute: async (signer, tradeId) => {
    const contract = new ethers.Contract(CONTRACT_ADDRESS, abi.abi, signer);
    const tx = await contract.raiseDispute(tradeId);
    return await tx.wait();
  },

  getTradeOnChain: async (provider, tradeId) => {
    const contract = new ethers.Contract(CONTRACT_ADDRESS, abi.abi, provider);
    return await contract.getTrade(tradeId);
  }
};
