import { useState } from 'react';
import { api } from '../services/api';
import type { PortfolioRiskResult } from '../types';

export const usePortfolioRisk = () => {
  const [results, setResults] = useState<PortfolioRiskResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [runMetadata, setRunMetadata] = useState<{
    runId: number;
    duration: number;
    timestamp: string;
    percentageChanges: Record<string, number>;
  } | null>(null);

  const runPortfolioRisk = async (
    countryPercentageChanges: Record<string, number>
  ) => {
    setLoading(true);
    setError(null);

    try {
      const response = await api.runPortfolioRisk({
        countryPercentageChanges,
      });

      setResults(response.results);
      setRunMetadata({
        runId: response.metadata.runId,
        duration: response.metadata.durationMs,
        timestamp: response.metadata.timestamp,
        percentageChanges: response.metadata.percentageChanges,
      });

      return true;
    } catch (err) {
      setError('Failed to run analysis');
      console.error(err);
      return false;
    } finally {
      setLoading(false);
    }
  };

  const loadRunResults = async (runId: number) => {
    try {
      const data = await api.getRunResults(runId);
      setResults(data.results);
      setRunMetadata({
        runId: data.metadata.runId,
        duration: data.metadata.durationMs,
        timestamp: data.metadata.timestamp,
        percentageChanges: data.metadata.percentageChanges,
      });
      setError(null);
    } catch (err) {
      setError(`Failed to load run #${runId}`);
      console.error(err);
    }
  };

  return {
    results,
    loading,
    error,
    runMetadata,
    runPortfolioRisk,
    loadRunResults,
  };
};
