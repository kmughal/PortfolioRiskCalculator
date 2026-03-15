import { useCountries } from './useCountries';
import { usePortfolioRisk } from './usePortfolioRisk';
import { useHistory } from './useHistory';

export const useAnalysisState = () => {
  const { countryChanges, error: countriesError, updateCountryChange } = useCountries();
  const {
    results,
    loading,
    error: analysisError,
    runMetadata,
    runPortfolioRisk,
    loadRunResults
  } = usePortfolioRisk();
  const { history, refreshHistory } = useHistory();

  const error = countriesError || analysisError;
  const hasResults = results.length > 0;

  return {
    countryChanges,
    updateCountryChange,
    results,
    loading,
    error,
    runMetadata,
    hasResults,
    runPortfolioRisk,
    loadRunResults,
    history,
    refreshHistory,
  };
};
