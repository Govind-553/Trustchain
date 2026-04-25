import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { api } from '../services/api';
import TrustBadge from '../components/TrustBadge';
import TradeCard from '../components/TradeCard';

const Profile = () => {
  const { walletAddress } = useParams();
  const [user, setUser] = useState(null);
  const [trades, setTrades] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchProfile();
  }, [walletAddress]);

  const fetchProfile = async () => {
    try {
      const userRes = await api.getUser(walletAddress);
      setUser(userRes.data);

      const tradesRes = await api.getTradesByUser(walletAddress);
      setTrades(tradesRes.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="text-center py-20">Loading profile...</div>;
  if (!user) return <div className="text-center py-20">User not found.</div>;

  return (
    <div className="max-w-7xl mx-auto px-6 py-12">
      <div className="bg-gray-900 border border-gray-800 rounded-3xl p-10 mb-12 flex flex-col md:flex-row gap-12 items-center">
        <div className="w-32 h-32 bg-gradient-to-br from-primary to-secondary rounded-full flex items-center justify-center text-5xl border-4 border-gray-800 shadow-2xl">
          {user.username ? user.username[0].toUpperCase() : '👤'}
        </div>
        
        <div className="flex-1 text-center md:text-left">
          <h2 className="text-3xl font-bold mb-2">{user.username || 'Anonymous User'}</h2>
          <div className="font-mono text-gray-500 mb-6 break-all">{user.walletAddress}</div>
          <div className="flex flex-wrap gap-4 justify-center md:justify-start">
            <TrustBadge score={user.trustScore} />
            <span className="bg-gray-800 px-3 py-1 rounded text-xs font-bold text-gray-400">
              Joined {new Date(user.createdAt).toLocaleDateString()}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-6 bg-gray-950 p-6 rounded-2xl border border-gray-800">
          <div className="text-center">
            <div className="text-2xl font-bold">{user.totalTrades}</div>
            <div className="text-[10px] text-gray-500 uppercase tracking-tighter">Trades</div>
          </div>
          <div className="text-center px-6 border-x border-gray-800">
            <div className="text-2xl font-bold text-success">{user.successfulTrades}</div>
            <div className="text-[10px] text-gray-500 uppercase tracking-tighter">Success</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-danger">{user.disputes}</div>
            <div className="text-[10px] text-gray-500 uppercase tracking-tighter">Disputes</div>
          </div>
        </div>
      </div>

      <h3 className="text-2xl font-bold mb-8">Recent Activity</h3>
      {trades.length > 0 ? (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {trades.slice(0, 6).map(trade => <TradeCard key={trade.tradeId} trade={trade} />)}
        </div>
      ) : (
        <div className="text-center py-10 text-gray-500">No recent trades to show.</div>
      )}
    </div>
  );
};

export default Profile;
