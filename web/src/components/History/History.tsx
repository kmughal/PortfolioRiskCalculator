import React from 'react';
import type { PortfolioRiskRunHistory } from '../../types';

interface HistoryProps {
  history: PortfolioRiskRunHistory[];
  countryFlags: Record<string, string>;
  onLoadRun: (runId: number) => void;
  currentRunId?: number;
}

export const History: React.FC<HistoryProps> = ({
  history,
  countryFlags,
  onLoadRun,
  currentRunId,
}) => {
  if (history.length === 0) {
    return (
      <div className="section">
        <h2>Run History</h2>
        <div className="history">
          <p style={{ color: '#94a3b8', textAlign: 'center', padding: '1rem' }}>No previous runs found</p>
        </div>
      </div>
    );
  }

  const parseDurationMs = (duration: string): number => {
    const match = duration.match(/(\d+):(\d+):(\d+)(?:\.(\d+))?/);
    if (!match) return 0;
    const [, hours, minutes, seconds, fraction = '0'] = match;

    const fractionMs = fraction.length > 0
      ? parseFloat(`0.${fraction}`) * 1000
      : 0;

    return (
      parseInt(hours, 10) * 3600000 +
      parseInt(minutes, 10) * 60000 +
      parseInt(seconds, 10) * 1000 +
      fractionMs
    );
  };

  return (
    <div className="section">
      <h2>Run History</h2>
      <div className="history">
        {history.map((run) => (
          <div
            key={run.runId}
            className={`history-item ${run.runId === currentRunId ? 'active' : ''}`}
            onClick={() => onLoadRun(run.runId)}
          >
            <div className="history-date">
              Run #{run.runId} • {new Date(run.timestamp).toLocaleString()}
            </div>
            <div className="history-details">
              {Object.entries(run.percentageChanges)
                .map(([country, value]) => {
                  const arrow = value > 0 ? '↑' : value < 0 ? '↓' : '→';
                  const sign = value > 0 ? '+' : '';
                  return `${countryFlags[country] || '🌍'} ${country} ${arrow} ${sign}${value}%`;
                })
                .join(' • ')}{' '}
              • {parseDurationMs(run.duration).toString().replace(/\.?0+$/, '')}ms
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
