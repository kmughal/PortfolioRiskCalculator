import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, waitFor } from '@testing-library/react';
import { usePortfolioRisk } from './usePortfolioRisk';
import { api } from '../services/api';
import type { PortfolioRiskResponse } from '../types';

vi.mock('../services/api');

describe('usePortfolioRisk', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should run portfolio risk analysis successfully', async () => {
    const mockResponse: PortfolioRiskResponse = {
      metadata: {
        runId: 1,
        timestamp: '2024-01-01T00:00:00Z',
        percentageChanges: { GB: -5, US: 10 },
        durationMs: 100,
      },
      results: [
        {
          portfolioName: 'Portfolio 1',
          country: 'GB',
          totalOutstandingLoanAmount: 1000000,
          scenarioCollateralValue: 950000,
          expectedLoss: 50000,
        },
      ],
    };

    vi.mocked(api.runPortfolioRisk).mockResolvedValue(mockResponse);

    const { result } = renderHook(() => usePortfolioRisk());

    expect(result.current.loading).toBe(false);
    expect(result.current.results).toEqual([]);

    const success = await result.current.runPortfolioRisk({ GB: -5, US: 10 });

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(success).toBe(true);

    await waitFor(() => {
      expect(result.current.results).toEqual(mockResponse.results);
    });

    expect(result.current.runMetadata).toEqual({
      runId: 1,
      duration: 100,
      timestamp: '2024-01-01T00:00:00Z',
      percentageChanges: { GB: -5, US: 10 },
    });
    expect(result.current.error).toBeNull();
  });

  it('should handle portfolio risk analysis error', async () => {
    const mockError = new Error('API Error');
    vi.mocked(api.runPortfolioRisk).mockRejectedValue(mockError);

    const { result } = renderHook(() => usePortfolioRisk());

    const success = await result.current.runPortfolioRisk({ GB: -5 });

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(success).toBe(false);

    await waitFor(() => {
      expect(result.current.error).toBe('Failed to run analysis');
    });

    expect(result.current.results).toEqual([]);
  });

  it('should load run results successfully', async () => {
    const mockResponse: PortfolioRiskResponse = {
      metadata: {
        runId: 2,
        timestamp: '2024-01-02T00:00:00Z',
        percentageChanges: { GB: -10 },
        durationMs: 150,
      },
      results: [
        {
          portfolioName: 'Portfolio 2',
          country: 'GB',
          totalOutstandingLoanAmount: 2000000,
          scenarioCollateralValue: 1800000,
          expectedLoss: 100000,
        },
      ],
    };

    vi.mocked(api.getRunResults).mockResolvedValue(mockResponse);

    const { result } = renderHook(() => usePortfolioRisk());

    await result.current.loadRunResults(2);

    await waitFor(() => {
      expect(result.current.results).toEqual(mockResponse.results);
    });

    expect(result.current.runMetadata).toEqual({
      runId: 2,
      duration: 150,
      timestamp: '2024-01-02T00:00:00Z',
      percentageChanges: { GB: -10 },
    });
    expect(result.current.error).toBeNull();
  });

  it('should handle load run results error', async () => {
    const mockError = new Error('Not found');
    vi.mocked(api.getRunResults).mockRejectedValue(mockError);

    const { result } = renderHook(() => usePortfolioRisk());

    await result.current.loadRunResults(999);

    await waitFor(() => {
      expect(result.current.error).toBe('Failed to load run #999');
    });
  });
});
