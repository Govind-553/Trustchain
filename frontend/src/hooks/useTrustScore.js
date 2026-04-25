import { useState, useEffect } from 'react';
import { api } from '../services/api';

export const useTrustScore = (walletAddress) => {
  const [score, setScore] = useState(null);
  const [label, setLabel] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (walletAddress) {
      const fetchScore = async () => {
        try {
          const res = await api.getTrustScore(walletAddress);
          setScore(res.data.trustScore);
          setLabel(res.data.label);
        } catch (err) {
          console.error(err);
        } finally {
          setLoading(false);
        }
      };
      fetchScore();
    }
  }, [walletAddress]);

  return { score, label, loading };
};
