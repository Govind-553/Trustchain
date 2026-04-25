import { useState, useEffect } from 'react';
import { api } from '../services/api';

export const useTrade = (tradeId) => {
  const [trade, setTrade] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (tradeId) {
      const fetchTrade = async () => {
        try {
          const res = await api.getTrade(tradeId);
          setTrade(res.data);
        } catch (err) {
          setError(err);
        } finally {
          setLoading(false);
        }
      };
      fetchTrade();
    }
  }, [tradeId]);

  return { trade, loading, error };
};
