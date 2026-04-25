import React from 'react';
import { useWallet } from '../context/WalletContext';

const WalletConnect = () => {
  const { address, connect, disconnect } = useWallet();

  const truncateAddress = (addr) => {
    return `${addr.substring(0, 6)}...${addr.substring(addr.length - 4)}`;
  };

  return (
    <div>
      {address ? (
        <div className="flex items-center gap-4">
          <span className="text-success font-medium bg-success/10 px-3 py-1 rounded-full border border-success/20">
            {truncateAddress(address)}
          </span>
          <button 
            onClick={disconnect}
            className="text-gray-400 hover:text-white text-sm"
          >
            Disconnect
          </button>
        </div>
      ) : (
        <button
          onClick={connect}
          className="bg-primary hover:bg-primary/90 text-white px-6 py-2 rounded-lg font-medium transition shadow-lg shadow-primary/20"
        >
          Connect Wallet
        </button>
      )}
    </div>
  );
};

export default WalletConnect;
