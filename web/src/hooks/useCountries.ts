import { useState, useEffect } from 'react';
import { api } from '../services/api';
import type { CountryPercentageChange } from '../types';

export const useCountries = () => {
  const [countries, setCountries] = useState<string[]>([]);
  const [countryChanges, setCountryChanges] = useState<CountryPercentageChange[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadCountries();
  }, []);

  const loadCountries = async () => {
    try {
      setLoading(true);
      const data = await api.getCountries();
      setCountries(data);
      setCountryChanges(
        data.map((country) => ({ country, percentageChange: 0 }))
      );
      setError(null);
    } catch (err) {
      setError('Failed to load countries');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const updateCountryChange = (country: string, value: number) => {
    setCountryChanges((prev) =>
      prev.map((cc) =>
        cc.country === country ? { ...cc, percentageChange: value } : cc
      )
    );
  };

  return {
    countries,
    countryChanges,
    error,
    loading,
    updateCountryChange,
  };
};
