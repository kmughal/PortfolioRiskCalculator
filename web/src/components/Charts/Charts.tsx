import React from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import type { StressTestResult } from '../../types';

interface ChartsProps {
  results: StressTestResult[];
  countryFlags: Record<string, string>;
}

const COLORS = ['#06b6d4', '#3b82f6', '#8b5cf6', '#ec4899', '#f59e0b', '#10b981'];

export const Charts: React.FC<ChartsProps> = ({ results, countryFlags }) => {
  const countryData = results.reduce((acc, result) => {
    const existing = acc.find(item => item.country === result.country);
    if (existing) {
      existing.loanAmount += result.totalOutstandingLoanAmount;
      existing.collateralValue += result.scenarioCollateralValue;
      existing.expectedLoss += result.expectedLoss;
    } else {
      acc.push({
        country: result.country,
        flag: countryFlags[result.country] || '🌍',
        loanAmount: result.totalOutstandingLoanAmount,
        collateralValue: result.scenarioCollateralValue,
        expectedLoss: result.expectedLoss,
      });
    }
    return acc;
  }, [] as Array<{
    country: string;
    flag: string;
    loanAmount: number;
    collateralValue: number;
    expectedLoss: number;
  }>);

  const portfolioData = results.reduce((acc, result) => {
    const existing = acc.find(item => item.name === result.portfolioName);
    if (existing) {
      existing.value += result.totalOutstandingLoanAmount;
    } else {
      acc.push({
        name: result.portfolioName,
        value: result.totalOutstandingLoanAmount,
      });
    }
    return acc;
  }, [] as Array<{ name: string; value: number }>);

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      notation: 'compact',
      maximumFractionDigits: 1,
    }).format(value);
  };

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      return (
        <div style={{
          background: 'white',
          padding: '12px',
          border: '2px solid #06b6d4',
          borderRadius: '8px',
          boxShadow: '0 4px 6px rgba(0,0,0,0.1)',
        }}>
          <p style={{ fontWeight: 600, marginBottom: '8px', color: '#0c4a6e' }}>
            {payload[0].payload.flag} {payload[0].payload.country || payload[0].payload.name}
          </p>
          {payload.map((entry: any, index: number) => (
            <p key={index} style={{ color: entry.color, fontSize: '0.875rem' }}>
              {entry.name}: {formatCurrency(entry.value)}
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  return (
    <div className="charts-container">
      <div className="chart-section">
        <h3>Loan vs Collateral by Country</h3>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={countryData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
            <XAxis
              dataKey="country"
              tick={{ fill: '#64748b', fontSize: 12 }}
              tickFormatter={(value) => {
                const item = countryData.find(d => d.country === value);
                return `${item?.flag} ${value}`;
              }}
            />
            <YAxis tick={{ fill: '#64748b', fontSize: 12 }} tickFormatter={formatCurrency} />
            <Tooltip content={<CustomTooltip />} />
            <Legend wrapperStyle={{ fontSize: '0.875rem' }} />
            <Bar dataKey="loanAmount" fill="#06b6d4" name="Loan Amount" radius={[8, 8, 0, 0]} />
            <Bar dataKey="collateralValue" fill="#3b82f6" name="Collateral Value" radius={[8, 8, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="charts-grid">
        <div className="chart-section">
          <h3>Expected Loss by Country</h3>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={countryData} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis type="number" tick={{ fill: '#64748b', fontSize: 12 }} tickFormatter={formatCurrency} />
              <YAxis
                dataKey="country"
                type="category"
                tick={{ fill: '#64748b', fontSize: 12 }}
                tickFormatter={(value) => {
                  const item = countryData.find(d => d.country === value);
                  return `${item?.flag} ${value}`;
                }}
              />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="expectedLoss" fill="#dc2626" name="Expected Loss" radius={[0, 8, 8, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="chart-section">
          <h3>Portfolio Distribution</h3>
          <ResponsiveContainer width="100%" height={250}>
            <PieChart>
              <Pie
                data={portfolioData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percent }) => `${name} (${(percent * 100).toFixed(0)}%)`}
                outerRadius={80}
                fill="#8884d8"
                dataKey="value"
              >
                {portfolioData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip content={<CustomTooltip />} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};
