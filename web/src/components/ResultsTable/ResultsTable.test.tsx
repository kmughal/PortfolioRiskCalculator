import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { ResultsTable } from './ResultsTable';
import type { PortfolioRiskResult } from '../types';

describe('ResultsTable', () => {
  const mockResults: PortfolioRiskResult[] = [
    {
      portfolioName: 'Portfolio 1',
      country: 'GB',
      totalOutstandingLoanAmount: 1000000.5,
      scenarioCollateralValue: 950000.25,
      expectedLoss: 50000.1,
    },
    {
      portfolioName: 'Portfolio 2',
      country: 'US',
      totalOutstandingLoanAmount: 2000000,
      scenarioCollateralValue: 2200000,
      expectedLoss: 100000,
    },
  ];

  const mockCountryFlags = {
    GB: '🇬🇧',
    US: '🇺🇸',
  };

  it('should render table with results', () => {
    render(
      <ResultsTable results={mockResults} countryFlags={mockCountryFlags} />
    );

    expect(screen.getByText('Portfolio 1')).toBeInTheDocument();
    expect(screen.getByText('Portfolio 2')).toBeInTheDocument();
  });

  it('should display country flags', () => {
    render(
      <ResultsTable results={mockResults} countryFlags={mockCountryFlags} />
    );

    expect(screen.getByText(/🇬🇧/)).toBeInTheDocument();
    expect(screen.getByText(/🇺🇸/)).toBeInTheDocument();
    expect(screen.getByText('GB')).toBeInTheDocument();
    expect(screen.getByText('US')).toBeInTheDocument();
  });

  it('should format currency values correctly', () => {
    render(
      <ResultsTable results={mockResults} countryFlags={mockCountryFlags} />
    );

    expect(screen.getByText('$1,000,000.50')).toBeInTheDocument();
    expect(screen.getByText('$950,000.25')).toBeInTheDocument();
    expect(screen.getByText('$50,000.10')).toBeInTheDocument();
  });

  it('should render table headers', () => {
    render(
      <ResultsTable results={mockResults} countryFlags={mockCountryFlags} />
    );

    expect(screen.getByText('Portfolio')).toBeInTheDocument();
    expect(screen.getByText('Country')).toBeInTheDocument();
    expect(screen.getByText('Loan Amount')).toBeInTheDocument();
    expect(screen.getByText('Collateral Value')).toBeInTheDocument();
    expect(screen.getByText('Change')).toBeInTheDocument();
    expect(screen.getByText('Expected Loss')).toBeInTheDocument();
  });

  it('should render all result rows', () => {
    render(
      <ResultsTable results={mockResults} countryFlags={mockCountryFlags} />
    );

    const rows = screen.getAllByRole('row');
    expect(rows).toHaveLength(3); // 1 header + 2 data rows
  });

  it('should use default flag for unknown countries', () => {
    const resultsWithUnknownCountry: PortfolioRiskResult[] = [
      {
        portfolioName: 'Portfolio X',
        country: 'XX',
        totalOutstandingLoanAmount: 1000000,
        scenarioCollateralValue: 950000,
        expectedLoss: 50000,
      },
    ];

    render(
      <ResultsTable
        results={resultsWithUnknownCountry}
        countryFlags={mockCountryFlags}
      />
    );

    expect(screen.getByText(/🌍/)).toBeInTheDocument();
    expect(screen.getByText('XX')).toBeInTheDocument();
  });
});
