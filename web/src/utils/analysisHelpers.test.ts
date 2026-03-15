import { describe, it, expect, vi } from 'vitest';
import { transformCountryChangesToRequest, resetCountryChanges, hasAnyCountryChanges } from './analysisHelpers';

describe('analysisHelpers', () => {
  describe('transformCountryChangesToRequest', () => {
    it('should transform array to object', () => {
      const input = [
        { country: 'GB', percentageChange: 5 },
        { country: 'US', percentageChange: -3 },
      ];
      const result = transformCountryChangesToRequest(input);
      expect(result).toEqual({ GB: 5, US: -3 });
    });

    it('should handle empty array', () => {
      const result = transformCountryChangesToRequest([]);
      expect(result).toEqual({});
    });

    it('should handle zero values', () => {
      const input = [
        { country: 'GB', percentageChange: 0 },
        { country: 'US', percentageChange: 0 },
      ];
      const result = transformCountryChangesToRequest(input);
      expect(result).toEqual({ GB: 0, US: 0 });
    });
  });

  describe('resetCountryChanges', () => {
    it('should call update function for each country with 0', () => {
      const updateFn = vi.fn();
      const countries = [
        { country: 'GB', percentageChange: 5 },
        { country: 'US', percentageChange: -3 },
      ];

      resetCountryChanges(countries, updateFn);

      expect(updateFn).toHaveBeenCalledTimes(2);
      expect(updateFn).toHaveBeenCalledWith('GB', 0);
      expect(updateFn).toHaveBeenCalledWith('US', 0);
    });

    it('should handle empty array', () => {
      const updateFn = vi.fn();
      resetCountryChanges([], updateFn);
      expect(updateFn).not.toHaveBeenCalled();
    });
  });

  describe('hasAnyCountryChanges', () => {
    it('should return true when at least one country has non-zero change', () => {
      const countries = [
        { country: 'GB', percentageChange: 5 },
        { country: 'US', percentageChange: 0 },
      ];
      expect(hasAnyCountryChanges(countries)).toBe(true);
    });

    it('should return true for negative values', () => {
      const countries = [
        { country: 'GB', percentageChange: 0 },
        { country: 'US', percentageChange: -3 },
      ];
      expect(hasAnyCountryChanges(countries)).toBe(true);
    });

    it('should return false when all countries have zero change', () => {
      const countries = [
        { country: 'GB', percentageChange: 0 },
        { country: 'US', percentageChange: 0 },
      ];
      expect(hasAnyCountryChanges(countries)).toBe(false);
    });

    it('should return false for empty array', () => {
      expect(hasAnyCountryChanges([])).toBe(false);
    });

    it('should return true when multiple countries have changes', () => {
      const countries = [
        { country: 'GB', percentageChange: 5 },
        { country: 'US', percentageChange: -3 },
        { country: 'DE', percentageChange: 2 },
      ];
      expect(hasAnyCountryChanges(countries)).toBe(true);
    });
  });
});
