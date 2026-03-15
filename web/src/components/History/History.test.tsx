import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import { History } from './History';
import type { PortfolioRiskRunHistory } from '../types';

describe('History', () => {
  const mockHistory: PortfolioRiskRunHistory[] = [
    {
      runId: 1,
      timestamp: '2024-01-01T12:00:00Z',
      percentageChanges: { GB: -5, US: 10 },
      duration: '00:00:00.1005',
    },
    {
      runId: 2,
      timestamp: '2024-01-02T13:00:00Z',
      percentageChanges: { DE: 15 },
      duration: '00:00:00.15075',
    },
  ];

  const mockCountryFlags = {
    GB: '🇬🇧',
    US: '🇺🇸',
    DE: '🇩🇪',
  };

  it('should display "No previous runs" when history is empty', () => {
    render(
      <History history={[]} countryFlags={mockCountryFlags} onLoadRun={vi.fn()} />
    );

    expect(screen.getByText('No previous runs found')).toBeInTheDocument();
  });

  it('should render history items', () => {
    render(
      <History
        history={mockHistory}
        countryFlags={mockCountryFlags}
        onLoadRun={vi.fn()}
      />
    );

    expect(screen.getByText(/Run #1/)).toBeInTheDocument();
    expect(screen.getByText(/Run #2/)).toBeInTheDocument();
  });

  it('should display percentage changes with flags', () => {
    render(
      <History
        history={mockHistory}
        countryFlags={mockCountryFlags}
        onLoadRun={vi.fn()}
      />
    );

    expect(screen.getByText(/🇬🇧 GB ↓ -5%/)).toBeInTheDocument();
    expect(screen.getByText(/🇺🇸 US ↑ \+10%/)).toBeInTheDocument();
    expect(screen.getByText(/🇩🇪 DE ↑ \+15%/)).toBeInTheDocument();
  });

  it('should display duration', () => {
    render(
      <History
        history={mockHistory}
        countryFlags={mockCountryFlags}
        onLoadRun={vi.fn()}
      />
    );

    expect(screen.getByText(/100\.5ms/)).toBeInTheDocument();
    expect(screen.getByText(/150\.75ms/)).toBeInTheDocument();
  });

  it('should call onLoadRun when history item is clicked', async () => {
    const user = userEvent.setup();
    const handleLoadRun = vi.fn();

    render(
      <History
        history={mockHistory}
        countryFlags={mockCountryFlags}
        onLoadRun={handleLoadRun}
      />
    );

    const firstItem = screen.getByText(/Run #1/).closest('.history-item');
    expect(firstItem).toBeInTheDocument();

    if (firstItem) {
      await user.click(firstItem);
      expect(handleLoadRun).toHaveBeenCalledWith(1);
    }
  });

  it('should handle multiple clicks', async () => {
    const user = userEvent.setup();
    const handleLoadRun = vi.fn();

    render(
      <History
        history={mockHistory}
        countryFlags={mockCountryFlags}
        onLoadRun={handleLoadRun}
      />
    );

    const firstItem = screen.getByText(/Run #1/).closest('.history-item');
    const secondItem = screen.getByText(/Run #2/).closest('.history-item');

    if (firstItem && secondItem) {
      await user.click(firstItem);
      await user.click(secondItem);

      expect(handleLoadRun).toHaveBeenCalledTimes(2);
      expect(handleLoadRun).toHaveBeenNthCalledWith(1, 1);
      expect(handleLoadRun).toHaveBeenNthCalledWith(2, 2);
    }
  });

  it('should use default flag for unknown countries', () => {
    const historyWithUnknownCountry: PortfolioRiskRunHistory[] = [
      {
        runId: 3,
        timestamp: '2024-01-03T14:00:00Z',
        percentageChanges: { XX: 5 },
        duration: '00:00:00.120',
      },
    ];

    render(
      <History
        history={historyWithUnknownCountry}
        countryFlags={mockCountryFlags}
        onLoadRun={vi.fn()}
      />
    );

    expect(screen.getByText(/🌍 XX ↑ \+5%/)).toBeInTheDocument();
  });
});
