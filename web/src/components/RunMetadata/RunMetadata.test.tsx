import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { RunMetadata } from './RunMetadata';

describe('RunMetadata', () => {
  const mockMetadata = {
    runId: 123,
    timestamp: '2024-01-15T10:30:00Z',
    percentageChanges: { GB: 5, US: -3, DE: 0 },
    duration: 150.75,
  };

  const mockCountryFlags = {
    GB: '🇬🇧',
    US: '🇺🇸',
    DE: '🇩🇪',
  };

  it('should render run ID', () => {
    render(<RunMetadata metadata={mockMetadata} countryFlags={mockCountryFlags} />);
    expect(screen.getByText('123')).toBeInTheDocument();
  });

  it('should render formatted timestamp', () => {
    render(<RunMetadata metadata={mockMetadata} countryFlags={mockCountryFlags} />);
    const formattedDate = new Date('2024-01-15T10:30:00Z').toLocaleString();
    expect(screen.getByText(formattedDate)).toBeInTheDocument();
  });

  it('should render duration in milliseconds', () => {
    render(<RunMetadata metadata={mockMetadata} countryFlags={mockCountryFlags} />);
    expect(screen.getByText(/150\.75 ms/)).toBeInTheDocument();
  });

  it('should render percentage changes with flags', () => {
    render(<RunMetadata metadata={mockMetadata} countryFlags={mockCountryFlags} />);
    expect(screen.getByText(/🇬🇧 GB: \+5%/)).toBeInTheDocument();
    expect(screen.getByText(/🇺🇸 US: -3%/)).toBeInTheDocument();
  });

  it('should not display countries with 0% change', () => {
    render(<RunMetadata metadata={mockMetadata} countryFlags={mockCountryFlags} />);
    const text = screen.getByText(/Percentage Changes:/);
    expect(text.textContent).not.toContain('DE');
  });

  it('should render all metadata labels', () => {
    render(<RunMetadata metadata={mockMetadata} countryFlags={mockCountryFlags} />);
    expect(screen.getByText('Run ID:')).toBeInTheDocument();
    expect(screen.getByText('Timestamp:')).toBeInTheDocument();
    expect(screen.getByText('Duration:')).toBeInTheDocument();
    expect(screen.getByText('Percentage Changes:')).toBeInTheDocument();
  });
});
