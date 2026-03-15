import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, waitFor } from '@testing-library/react';
import { useHistory } from './useHistory';
import { api } from '../services/api';
import type { PortfolioRiskRunHistory } from '../types';

vi.mock('../services/api');

describe('useHistory', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should load history on mount', async () => {
    const mockHistory: PortfolioRiskRunHistory[] = [
      {
        runId: 1,
        timestamp: '2024-01-01T00:00:00Z',
        percentageChanges: { GB: -5, US: 10 },
        duration: '00:00:00.100',
      },
      {
        runId: 2,
        timestamp: '2024-01-02T00:00:00Z',
        percentageChanges: { DE: 15 },
        duration: '00:00:00.150',
      },
    ];

    vi.mocked(api.getHistory).mockResolvedValue(mockHistory);

    const { result } = renderHook(() => useHistory());

    expect(result.current.loading).toBe(true);

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.history).toEqual(mockHistory);
    expect(result.current.error).toBeNull();
  });

  it('should handle error when loading history fails', async () => {
    const mockError = new Error('Failed to fetch history');
    vi.mocked(api.getHistory).mockRejectedValue(mockError);

    const { result } = renderHook(() => useHistory());

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.error).toBe('Failed to load history');
    expect(result.current.history).toEqual([]);
  });

  it('should refresh history', async () => {
    const mockHistory1: PortfolioRiskRunHistory[] = [
      {
        runId: 1,
        timestamp: '2024-01-01T00:00:00Z',
        percentageChanges: { GB: -5 },
        duration: '00:00:00.100',
      },
    ];

    const mockHistory2: PortfolioRiskRunHistory[] = [
      ...mockHistory1,
      {
        runId: 2,
        timestamp: '2024-01-02T00:00:00Z',
        percentageChanges: { US: 10 },
        duration: '00:00:00.120',
      },
    ];

    vi.mocked(api.getHistory)
      .mockResolvedValueOnce(mockHistory1)
      .mockResolvedValueOnce(mockHistory2);

    const { result } = renderHook(() => useHistory());

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.history).toEqual(mockHistory1);

    await result.current.refreshHistory();

    await waitFor(() => {
      expect(result.current.history).toEqual(mockHistory2);
    });
  });

  it('should return empty array when no history exists', async () => {
    vi.mocked(api.getHistory).mockResolvedValue([]);

    const { result } = renderHook(() => useHistory());

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.history).toEqual([]);
    expect(result.current.error).toBeNull();
  });
});
