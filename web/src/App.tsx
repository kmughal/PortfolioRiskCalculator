import { useState } from 'react';
import { ResultsTable, History, InputParameters, SectionHeader, RunMetadata, ErrorMessage } from './components';
import { useAnalysisState } from './hooks';
import { transformCountryChangesToRequest, resetCountryChanges, hasAnyCountryChanges } from './utils';
import { COUNTRY_FLAGS } from './constants';
import './App.css';

function App() {
  const [validationError, setValidationError] = useState<string | null>(null);

  const {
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
  } = useAnalysisState();

  const handleRunAnalysis = async () => {
    if (!hasAnyCountryChanges(countryChanges)) {
      setValidationError('Please enter at least one percentage change before running the analysis.');
      return;
    }

    const countryPercentageChanges = transformCountryChangesToRequest(countryChanges);
    const success = await runPortfolioRisk(countryPercentageChanges);
    if (success) {
      await refreshHistory();
    }
  };

  const handleLoadRun = async (runId: number) => {
    await loadRunResults(runId);
  };

  const handleReset = () => {
    resetCountryChanges(countryChanges, updateCountryChange);
  };

  return (
    <div className="App">
      {validationError && (
        <ErrorMessage
          message={validationError}
          onClose={() => setValidationError(null)}
        />
      )}

      <div className="header">
        <h1>Portfolio Analysis</h1>
        <p className="subtitle">
          Analyze portfolio risk under different market scenarios
        </p>
      </div>

      <div className="container">
        <InputParameters
          countryChanges={countryChanges}
          countryFlags={COUNTRY_FLAGS}
          loading={loading}
          error={error}
          onUpdateCountryChange={updateCountryChange}
          onRunAnalysis={handleRunAnalysis}
          onReset={handleReset}
        />

        {hasResults ? (
          <div className="results-history-grid">
            <div className="section">
              <SectionHeader
                title={`Results${runMetadata ? ` - Run #${runMetadata.runId}` : ''}`}
              />
              {runMetadata && <RunMetadata metadata={runMetadata} countryFlags={COUNTRY_FLAGS} />}
              <ResultsTable results={results} countryFlags={COUNTRY_FLAGS} />
            </div>

            <History
              history={history}
              countryFlags={COUNTRY_FLAGS}
              onLoadRun={handleLoadRun}
              currentRunId={runMetadata?.runId}
            />
          </div>
        ) : (
          <History
            history={history}
            countryFlags={COUNTRY_FLAGS}
            onLoadRun={handleLoadRun}
            currentRunId={runMetadata?.runId}
          />
        )}
      </div>
    </div>
  );
}

export default App;
