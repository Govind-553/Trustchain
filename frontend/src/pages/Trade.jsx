import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useWallet } from '../context/WalletContext';
import { api } from '../services/api';
import { contractService } from '../services/contract';
import TrustBadge from '../components/TrustBadge';
import DisputeModal from '../components/DisputeModal';

const TradeDetail = () => {
  const { tradeId } = useParams();
  const { address, signer } = useWallet();
  const [trade, setTrade] = useState(null);
  const [buyerScore, setBuyerScore] = useState(50);
  const [sellerScore, setSellerScore] = useState(50);
  const [loading, setLoading] = useState(true);
  const [showDispute, setShowDispute] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);

  useEffect(() => {
    fetchData();
  }, [tradeId]);

  const fetchData = async () => {
    try {
      const tradeRes = await api.getTrade(tradeId);
      setTrade(tradeRes.data);

      const bScore = await api.getTrustScore(tradeRes.data.buyer);
      setBuyerScore(bScore.data.trustScore);

      const sScore = await api.getTrustScore(tradeRes.data.seller);
      setSellerScore(sScore.data.trustScore);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleRelease = async () => {
    setActionLoading(true);
    try {
      await contractService.releaseFunds(signer, tradeId);
      await api.updateTradeStatus(tradeId, 'COMPLETED');
      fetchData();
    } catch (err) {
      console.error(err);
    } finally {
      setActionLoading(false);
    }
  };

  const handleRaiseDispute = async (disputeData) => {
    try {
      await contractService.raiseDispute(signer, tradeId);
      await api.raiseDispute(disputeData);
      fetchData();
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) return <div className="text-center py-20">Loading trade details...</div>;
  if (!trade) return <div className="text-center py-20">Trade not found.</div>;

  const isBuyer = address?.toLowerCase() === trade.buyer.toLowerCase();
  const canAct = isBuyer && trade.status === 'ACTIVE';

  return (
    <div className="max-w-4xl mx-auto px-6 py-12">
      <Link to="/dashboard" className="text-gray-400 hover:text-white mb-8 inline-block">← Back to Dashboard</Link>
      
      <div className="bg-gray-900 border border-gray-800 rounded-3xl p-8 mb-8">
        <div className="flex justify-between items-start mb-8 pb-8 border-b border-gray-800">
          <div>
            <h2 className="text-3xl font-bold mb-2">Trade Details</h2>
            <p className="text-gray-500 font-mono text-sm uppercase tracking-tighter">ID: {tradeId}</p>
          </div>
          <div className="text-right">
            <div className="text-sm text-gray-500 uppercase mb-1">Status</div>
            <div className="text-xl font-bold text-primary">{trade.status}</div>
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-12 mb-12">
          <div className="space-y-6">
            <div>
              <div className="text-xs text-gray-500 uppercase mb-2">Buyer Address</div>
              <div className="text-sm font-medium mb-2 break-all">{trade.buyer}</div>
              <TrustBadge score={buyerScore} />
            </div>
            <div>
              <div className="text-xs text-gray-500 uppercase mb-2">Seller Address</div>
              <div className="text-sm font-medium mb-2 break-all">{trade.seller}</div>
              <TrustBadge score={sellerScore} />
            </div>
          </div>
          <div className="bg-gray-950 p-6 rounded-2xl border border-gray-800">
            <div className="text-xs text-gray-500 uppercase mb-1">Total Amount</div>
            <div className="text-4xl font-bold mb-4">{trade.amount} {trade.currency}</div>
            <div className="text-xs text-gray-400">Created: {new Date(trade.createdAt).toLocaleString()}</div>
            {trade.txHash && (
              <a 
                href={`https://mumbai.polygonscan.com/tx/${trade.txHash}`} 
                target="_blank" 
                className="block mt-4 text-secondary text-sm hover:underline"
              >
                View on Polygonscan ↗
              </a>
            )}
          </div>
        </div>

        {canAct && (
          <div className="flex gap-4 pt-8 border-t border-gray-800">
            <button
              onClick={handleRelease}
              disabled={actionLoading}
              className="flex-1 py-4 bg-success text-white font-bold rounded-xl hover:bg-success/90 transition disabled:opacity-50"
            >
              Confirm Receipt & Release Funds
            </button>
            <button
              onClick={() => setShowDispute(true)}
              className="flex-1 py-4 border border-danger text-danger font-bold rounded-xl hover:bg-danger/10 transition"
            >
              Raise Dispute
            </button>
          </div>
        )}

        {trade.status === 'DISPUTED' && (
          <div className="mt-8 p-6 bg-warn/10 border border-warn/20 rounded-2xl text-center">
            <p className="text-warn font-bold">This trade is under dispute.</p>
            <Link to={`/dispute/${tradeId}`} className="text-sm text-secondary hover:underline mt-2 inline-block">
              View Dispute Progress →
            </Link>
          </div>
        )}
      </div>

      {showDispute && (
        <DisputeModal 
          tradeId={tradeId} 
          onClose={() => setShowDispute(false)} 
          onSubmit={handleRaiseDispute} 
        />
      )}
    </div>
  );
};

export default TradeDetail;
