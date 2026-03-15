import type { CountryPercentageChange } from '../types';

export const transformCountryChangesToRequest = (
  countryChanges: CountryPercentageChange[]
): Record<string, number> => {
  return countryChanges.reduce(
    (acc, { country, percentageChange }) => ({ ...acc, [country]: percentageChange }),
    {} as Record<string, number>
  );
};

export const resetCountryChanges = (
  countryChanges: CountryPercentageChange[],
  updateFn: (country: string, value: number) => void
): void => {
  countryChanges.forEach(({ country }) => updateFn(country, 0));
};

export const hasAnyCountryChanges = (
  countryChanges: CountryPercentageChange[]
): boolean => {
  return countryChanges.some(({ percentageChange }) => percentageChange !== 0);
};
