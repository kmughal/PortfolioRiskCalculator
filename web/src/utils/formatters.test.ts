import { describe, it, expect } from 'vitest';
import { formatCurrency, formatCurrencyCompact } from './formatters';

describe('formatters', () => {
  describe('formatCurrency', () => {
    it('should format positive numbers as USD', () => {
      expect(formatCurrency(1234.56)).toBe('$1,234.56');
    });

    it('should format negative numbers as USD', () => {
      expect(formatCurrency(-1234.56)).toBe('-$1,234.56');
    });

    it('should format zero', () => {
      expect(formatCurrency(0)).toBe('$0.00');
    });

    it('should include two decimal places', () => {
      expect(formatCurrency(100)).toBe('$100.00');
    });

    it('should handle large numbers', () => {
      expect(formatCurrency(1000000)).toBe('$1,000,000.00');
    });
  });

  describe('formatCurrencyCompact', () => {
    it('should format large numbers compactly', () => {
      const result = formatCurrencyCompact(1200000);
      expect(result).toMatch(/\$1\.2M/);
    });

    it('should format thousands compactly', () => {
      const result = formatCurrencyCompact(1200);
      expect(result).toMatch(/\$1\.2K/);
    });

    it('should handle small numbers', () => {
      expect(formatCurrencyCompact(100)).toBe('$100');
    });
  });
});
