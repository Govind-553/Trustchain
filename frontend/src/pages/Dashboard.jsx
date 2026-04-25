import React, { useState, useEffect } from 'react';
import { useWallet } from '../context/WalletContext';
import TradeCard from '../components/TradeCard';
import RiskWarning from '../components/RiskWarning';
import { api } from '../services/api';
import { contractService } from '../services/contract';

const Dashboard = () => {
  const { address, signer } = useWallet();
  const [trades, setTrades] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [formData, setFormData] = useState({ seller: '', amount: '' });
  const [riskData, setRiskData] = useState(null);
  const [isCreating, setIsCreating] = useState(false);

  useEffect(() => {
    if (address) fetchTrades();
  }, [address]);

  const fetchTrades = async () => {
    try {
      const res = await api.getTradesByUser(address);
      setTrades(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleCheckRisk = async (e) => {
    e.preventDefault();
    try {
      const res = await api.checkRisk({
        buyerWallet: address,
        sellerWallet: formData.seller,
        amount: parseFloat(formData.amount)
      });
      setRiskData(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleCreateTrade = async () => {
    setIsCreating(true);
    try {
      // 1. On-chain transaction
      const tradeId = crypto.randomUUID();
      const receipt = await contractService.createTrade(
        signer, 
        tradeId, 
        formData.seller, 
        formData.amount
      );

      // 2. Save to DB
      await api.createTrade({
        seller: formData.seller,
        amount: formData.amount,
        txHash: receipt.hash,
        riskScore: riskData?.riskLevel === 'HIGH' ? 80 : 20
      });

      setShowCreate(false);
      fetchTrades();
    } catch (err) {
      console.error(err);
      alert('Trade creation failed. See console.');
    } finally {
      setIsCreating(false);
    }
  };

  if (!address) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <div className="text-6xl mb-6">🔒</div>
        <h2 className="text-3xl font-bold mb-4">Wallet Not Connected</h2>
        <p className="text-gray-400 mb-8">Please connect your wallet to view your dashboard.</p>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-6 py-12">
      <div className="flex justify-between items-center mb-10">
        <div>
          <h2 className="text-4xl font-bold mb-2">Dashboard</h2>
          <p className="text-gray-400">Manage your active escrows and trade history.</p>
        </div>
        <button
          onClick={() => setShowCreate(true)}
          className="bg-primary hover:bg-primary/90 text-white px-8 py-3 rounded-xl font-bold transition shadow-lg shadow-primary/20"
        >
          + Create New Trade
        </button>
      </div>

      {showCreate && (
        <div className="mb-12 bg-gray-900 border border-gray-800 rounded-3xl p-8 max-w-2xl mx-auto shadow-2xl">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-2xl font-bold">New Escrow Trade</h3>
            <button onClick={() => { setShowCreate(false); setRiskData(null); }} className="text-gray-500 hover:text-white">✕</button>
          </div>

          <form onSubmit={handleCheckRisk} className="space-y-6">
            <div>
              <label className="block text-xs text-gray-500 uppercase tracking-wider mb-2">Seller Wallet Address</label>
              <input
                required
                value={formData.seller}
                onChange={(e) => setFormData({...formData, seller: e.target.value})}
                className="w-full bg-gray-950 border border-gray-800 rounded-xl p-4 focus:border-primary outline-none"
                placeholder="0x..."
              />
            </div>
            <div>
              <label className="block text-xs text-gray-500 uppercase tracking-wider mb-2">Amount (MATIC)</label>
              <input
                required
                type="number"
                step="0.0001"
                value={formData.amount}
                onChange={(e) => setFormData({...formData, amount: e.target.value})}
                className="w-full bg-gray-950 border border-gray-800 rounded-xl p-4 focus:border-primary outline-none"
                placeholder="1.5"
              />
            </div>

            {riskData && <RiskWarning riskLevel={riskData.riskLevel} flags={riskData.flags} />}

            {!riskData ? (
              <button type="submit" className="w-full py-4 bg-secondary text-white font-bold rounded-xl hover:bg-secondary/90 transition">
                Analyze Risk
              </button>
            ) : (
              <div className="flex gap-4">
                <button 
                  type="button"
                  onClick={() => setRiskData(null)}
                  className="flex-1 py-4 border border-gray-800 rounded-xl font-bold hover:bg-gray-800 transition"
                >
                  Back
                </button>
                <button 
                  type="button"
                  onClick={handleCreateTrade}
                  disabled={isCreating}
                  className="flex-1 py-4 bg-success text-white font-bold rounded-xl hover:bg-success/90 transition disabled:opacity-50"
                >
                  {isCreating ? 'Creating...' : 'Confirm & Deposit'}
                </button>
              </div>
            )}
          </form>
        </div>
      )}

      {loading ? (
        <div className="text-center py-20 text-gray-500">Loading trades...</div>
      ) : trades.length > 0 ? (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {trades.map(trade => <TradeCard key={trade.tradeId} trade={trade} />)}
        </div>
      ) : (
        <div className="text-center py-20 border-2 border-dashed border-gray-800 rounded-3xl">
          <p className="text-gray-500 text-lg">No trades found. Create your first one!</p>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
