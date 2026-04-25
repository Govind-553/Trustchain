import React, { useState } from 'react';

const DisputeModal = ({ tradeId, onClose, onSubmit }) => {
  const [reason, setReason] = useState('');
  const [evidence, setEvidence] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await onSubmit({ tradeId, reason, evidence: [evidence] });
      onClose();
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
      <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6 w-full max-w-md animate-in fade-in zoom-in duration-300">
        <h3 className="text-xl font-bold mb-4">Raise a Dispute</h3>
        <p className="text-gray-400 text-sm mb-6">
          Funds for trade <span className="text-gray-200 font-mono">{tradeId.substring(0, 8)}...</span> will be locked until resolved by platform admin.
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs text-gray-500 uppercase tracking-wider mb-1">Reason for Dispute</label>
            <textarea
              required
              value={reason}
              onChange={(e) => setReason(e.target.setReason)}
              className="w-full bg-gray-950 border border-gray-800 rounded-lg p-3 text-sm focus:border-primary outline-none h-32"
              placeholder="Explain the issue in detail..."
            />
          </div>
          <div>
            <label className="block text-xs text-gray-500 uppercase tracking-wider mb-1">Evidence URL (Optional)</label>
            <input
              type="text"
              value={evidence}
              onChange={(e) => setEvidence(e.target.value)}
              className="w-full bg-gray-950 border border-gray-800 rounded-lg p-3 text-sm focus:border-primary outline-none"
              placeholder="Link to photos, chats, etc."
            />
          </div>

          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-6 py-2.5 rounded-lg border border-gray-800 text-gray-400 hover:text-white transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 px-6 py-2.5 rounded-lg bg-danger hover:bg-danger/90 text-white font-bold transition disabled:opacity-50"
            >
              {loading ? 'Submitting...' : 'Submit Dispute'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default DisputeModal;
