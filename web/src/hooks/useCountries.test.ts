import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, waitFor } from '@testing-library/react';
import { useCountries } from './useCountries';
import { api } from '../services/api';

vi.mock('../services/api');

describe('useCountries', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should load countries on mount', async () => {
    const mockCountries = ['GB', 'US', 'DE'];
    vi.mocked(api.getCountries).mockResolvedValue(mockCountries);

    const { result } = renderHook(() => useCountries());

    expect(result.current.loading).toBe(true);

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.countries).toEqual(mockCountries);
    expect(result.current.countryChanges).toEqual([
      { country: 'GB', percentageChange: 0 },
      { country: 'US', percentageChange: 0 },
      { country: 'DE', percentageChange: 0 },
    ]);
    expect(result.current.error).toBeNull();
  });

  it('should handle error when loading countries fails', async () => {
    const mockError = new Error('Failed to fetch');
    vi.mocked(api.getCountries).mockRejectedValue(mockError);

    const { result } = renderHook(() => useCountries());

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.error).toBe('Failed to load countries');
    expect(result.current.countries).toEqual([]);
  });

  it('should update country change value', async () => {
    const mockCountries = ['GB', 'US'];
    vi.mocked(api.getCountries).mockResolvedValue(mockCountries);

    const { result } = renderHook(() => useCountries());

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    result.current.updateCountryChange('GB', -5.5);

    await waitFor(() => {
      expect(result.current.countryChanges).toEqual([
        { country: 'GB', percentageChange: -5.5 },
        { country: 'US', percentageChange: 0 },
      ]);
    });
  });

  it('should only update the specified country', async () => {
    const mockCountries = ['GB', 'US', 'DE'];
    vi.mocked(api.getCountries).mockResolvedValue(mockCountries);

    const { result } = renderHook(() => useCountries());

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    result.current.updateCountryChange('US', 10.2);

    await waitFor(() => {
      expect(result.current.countryChanges).toEqual([
        { country: 'GB', percentageChange: 0 },
        { country: 'US', percentageChange: 10.2 },
        { country: 'DE', percentageChange: 0 },
      ]);
    });
  });
});
