import { useState, useEffect } from 'react';
import { api } from '../services/api';
import type { StressTestRunHistory } from '../types';

export const useHistory = () => {
  const [history, setHistory] = useState<StressTestRunHistory[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadHistory();
  }, []);

  const loadHistory = async () => {
    try {
      setLoading(true);
      const data = await api.getHistory();
      setHistory(data);
      setError(null);
    } catch (err) {
      setError('Failed to load history');
      console.error('Failed to load history:', err);
    } finally {
      setLoading(false);
    }
  };

  const refreshHistory = async () => {
    await loadHistory();
  };

  return {
    history,
    error,
    loading,
    refreshHistory,
  };
};
