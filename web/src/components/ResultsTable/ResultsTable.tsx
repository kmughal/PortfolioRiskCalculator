import React from 'react';
import type { PortfolioRiskResult } from '../../types';

interface ResultsTableProps {
  results: PortfolioRiskResult[];
  countryFlags: Record<string, string>;
}

const formatCurrency = (value: number): string => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
};

export const ResultsTable: React.FC<ResultsTableProps> = ({
  results,
  countryFlags,
}) => {
  const getValueChange = (collateral: number, loan: number) => {
    const change = collateral - loan;
    if (change > 0) {
      return <span className="trend-indicator positive">↑ {formatCurrency(change)}</span>;
    } else if (change < 0) {
      return <span className="trend-indicator negative">↓ {formatCurrency(Math.abs(change))}</span>;
    }
    return <span className="trend-indicator neutral">{formatCurrency(0)}</span>;
  };

  return (
    <div className="results-table">
      <table>
        <thead>
          <tr>
            <th>Portfolio</th>
            <th>Country</th>
            <th>Loan Amount</th>
            <th>Collateral Value</th>
            <th>Change</th>
            <th>Expected Loss</th>
          </tr>
        </thead>
        <tbody>
          {results.map((result, index) => (
            <tr key={index}>
              <td><strong>{result.portfolioName}</strong></td>
              <td>
                {countryFlags[result.country] || '🌍'} <strong>{result.country}</strong>
              </td>
              <td className="number">
                {formatCurrency(result.totalOutstandingLoanAmount)}
              </td>
              <td className="number">
                {formatCurrency(result.scenarioCollateralValue)}
              </td>
              <td className="number">
                {getValueChange(result.scenarioCollateralValue, result.totalOutstandingLoanAmount)}
              </td>
              <td className="number expected-loss">
                {formatCurrency(result.expectedLoss)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};
