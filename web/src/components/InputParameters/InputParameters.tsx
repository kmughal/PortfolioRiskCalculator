import { CountryInput } from '../CountryInput';
import { SectionHeader } from '../SectionHeader';
import { ActionButtons } from '../ActionButtons';

interface CountryChange {
  country: string;
  percentageChange: number;
}

interface InputParametersProps {
  countryChanges: CountryChange[];
  countryFlags: Record<string, string>;
  loading: boolean;
  error: string | null;
  onUpdateCountryChange: (country: string, value: number) => void;
  onRunAnalysis: () => void;
  onReset: () => void;
}

export function InputParameters({
  countryChanges,
  countryFlags,
  loading,
  error,
  onUpdateCountryChange,
  onRunAnalysis,
  onReset,
}: InputParametersProps) {
  return (
    <div className="section">
      <SectionHeader
        title="Input Parameters"
        subtitle="Enter the percentage change in house prices for each country. Use negative values for price decreases."
      />

      <div className="country-inputs">
        {countryChanges.map(({ country, percentageChange }) => (
          <CountryInput
            key={country}
            country={country}
            flag={countryFlags[country] || '🌍'}
            value={percentageChange}
            onChange={(value) => onUpdateCountryChange(country, value)}
          />
        ))}
      </div>

      <ActionButtons
        onRunAnalysis={onRunAnalysis}
        onReset={onReset}
        loading={loading}
      />

      {error && <div className="error">{error}</div>}
    </div>
  );
}
