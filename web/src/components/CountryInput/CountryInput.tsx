import React from 'react';

interface CountryInputProps {
  country: string;
  value: number;
  onChange: (value: number) => void;
  flag: string;
}

export const CountryInput: React.FC<CountryInputProps> = ({
  country,
  value,
  onChange,
  flag,
}) => {
  const getTrendIndicator = () => {
    if (value > 0) {
      return <span className="trend-indicator positive">↑ {value}%</span>;
    } else if (value < 0) {
      return <span className="trend-indicator negative">↓ {value}%</span>;
    }
    return <span className="trend-indicator neutral">0%</span>;
  };

  return (
    <div className="country-input">
      <label htmlFor={`input-${country}`}>
        {flag} {country}
      </label>
      <input
        type="number"
        id={`input-${country}`}
        step="0.01"
        placeholder="0"
        value={value}
        onChange={(e) => onChange(parseFloat(e.target.value) || 0)}
      />
      {getTrendIndicator()}
    </div>
  );
};
