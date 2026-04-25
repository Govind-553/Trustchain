import React from 'react';
import { Link } from 'react-router-dom';

const TradeCard = ({ trade }) => {
  const getStatusColor = () => {
    switch (trade.status) {
      case 'COMPLETED': return 'text-success bg-success/10 border-success/20';
      case 'ACTIVE': return 'text-primary bg-primary/10 border-primary/20';
      case 'DISPUTED': return 'text-warn bg-warn/10 border-warn/20';
      case 'REFUNDED': return 'text-danger bg-danger/10 border-danger/20';
      default: return 'text-gray-400 bg-gray-400/10 border-gray-400/20';
    }
  };

  return (
    <Link to={`/trade/${trade.tradeId}`} className="block group">
      <div className="bg-gray-900 border border-gray-800 rounded-xl p-5 hover:border-primary/50 transition duration-300">
        <div className="flex justify-between items-start mb-4">
          <div className="text-xs text-gray-500 font-mono">ID: {trade.tradeId}</div>
          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${getStatusColor()}`}>
            {trade.status}
          </span>
        </div>
        
        <div className="grid grid-cols-2 gap-4 mb-4">
          <div>
            <div className="text-[10px] text-gray-500 uppercase tracking-wider mb-1">Buyer</div>
            <div className="text-sm font-medium truncate">{trade.buyer}</div>
          </div>
          <div>
            <div className="text-[10px] text-gray-500 uppercase tracking-wider mb-1">Seller</div>
            <div className="text-sm font-medium truncate">{trade.seller}</div>
          </div>
        </div>

        <div className="flex justify-between items-end">
          <div>
            <div className="text-[10px] text-gray-500 uppercase tracking-wider mb-1">Amount</div>
            <div className="text-lg font-bold">{trade.amount} {trade.currency}</div>
          </div>
          <div className="text-[10px] text-gray-500">
            {new Date(trade.createdAt).toLocaleDateString()}
          </div>
        </div>
      </div>
    </Link>
  );
};

export default TradeCard;
