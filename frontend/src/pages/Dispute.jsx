import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { api } from '../services/api';

const DisputePage = () => {
  const { tradeId } = useParams();
  const [dispute, setDispute] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDispute();
  }, [tradeId]);

  const fetchDispute = async () => {
    try {
      const res = await api.getDispute(tradeId);
      setDispute(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="text-center py-20">Loading dispute status...</div>;
  if (!dispute) return <div className="text-center py-20">No active dispute found for this trade.</div>;

  return (
    <div className="max-w-4xl mx-auto px-6 py-12">
      <Link to={`/trade/${tradeId}`} className="text-gray-400 hover:text-white mb-8 inline-block">← Back to Trade</Link>
      
      <div className="bg-gray-900 border border-gray-800 rounded-3xl p-8">
        <div className="mb-8">
          <h2 className="text-3xl font-bold mb-2">Dispute Resolution</h2>
          <p className="text-gray-500 font-mono text-sm uppercase">Trade: {tradeId}</p>
        </div>

        <div className="space-y-12">
          <section>
            <h4 className="text-xs text-gray-500 uppercase tracking-widest mb-4">Reason for Dispute</h4>
            <div className="bg-gray-950 p-6 rounded-2xl border border-gray-800 italic text-gray-300">
              "{dispute.reason}"
            </div>
          </section>

          <section>
            <h4 className="text-xs text-gray-500 uppercase tracking-widest mb-4">AI Analysis & Recommendation</h4>
            <div className="bg-primary/5 p-6 rounded-2xl border border-primary/20">
              <div className="flex items-center gap-2 text-primary font-bold mb-4">
                <span>🤖 TRUST-SCAN ANALYSIS</span>
              </div>
              <p className="text-gray-200 leading-relaxed">
                {dispute.aiAnalysis || 'Analysis in progress...'}
              </p>
            </div>
          </section>

          <section>
            <h4 className="text-xs text-gray-500 uppercase tracking-widest mb-4">Current Status</h4>
            <div className="flex items-center gap-6">
              <div className="px-6 py-3 bg-gray-800 rounded-xl">
                <div className="text-[10px] text-gray-500 uppercase mb-1">Resolution</div>
                <div className="font-bold tracking-widest">{dispute.resolution}</div>
              </div>
              <div className="text-gray-400 text-sm">
                Expected resolution time: <span className="text-white font-medium">12-24 hours</span>
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};

export default DisputePage;
