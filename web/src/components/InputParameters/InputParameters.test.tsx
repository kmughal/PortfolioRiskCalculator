import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { InputParameters } from './InputParameters';

describe('InputParameters', () => {
  const mockCountryChanges = [
    { country: 'GB', percentageChange: 5 },
    { country: 'US', percentageChange: -3 },
  ];

  const mockCountryFlags = {
    GB: '🇬🇧',
    US: '🇺🇸',
  };

  it('should render section header', () => {
    const onUpdateCountryChange = vi.fn();
    const onRunAnalysis = vi.fn();
    const onReset = vi.fn();

    render(
      <InputParameters
        countryChanges={mockCountryChanges}
        countryFlags={mockCountryFlags}
        loading={false}
        error={null}
        onUpdateCountryChange={onUpdateCountryChange}
        onRunAnalysis={onRunAnalysis}
        onReset={onReset}
      />
    );

    expect(screen.getByText('Input Parameters')).toBeInTheDocument();
    expect(screen.getByText(/Enter the percentage change in house prices/)).toBeInTheDocument();
  });

  it('should render country inputs', () => {
    const onUpdateCountryChange = vi.fn();
    const onRunAnalysis = vi.fn();
    const onReset = vi.fn();

    render(
      <InputParameters
        countryChanges={mockCountryChanges}
        countryFlags={mockCountryFlags}
        loading={false}
        error={null}
        onUpdateCountryChange={onUpdateCountryChange}
        onRunAnalysis={onRunAnalysis}
        onReset={onReset}
      />
    );

    expect(screen.getByText('🇬🇧 GB')).toBeInTheDocument();
    expect(screen.getByText('🇺🇸 US')).toBeInTheDocument();
  });

  it('should render action buttons', () => {
    const onUpdateCountryChange = vi.fn();
    const onRunAnalysis = vi.fn();
    const onReset = vi.fn();

    render(
      <InputParameters
        countryChanges={mockCountryChanges}
        countryFlags={mockCountryFlags}
        loading={false}
        error={null}
        onUpdateCountryChange={onUpdateCountryChange}
        onRunAnalysis={onRunAnalysis}
        onReset={onReset}
      />
    );

    expect(screen.getByText('Run Analysis')).toBeInTheDocument();
    expect(screen.getByText('Reset')).toBeInTheDocument();
  });

  it('should display error message when error is present', () => {
    const onUpdateCountryChange = vi.fn();
    const onRunAnalysis = vi.fn();
    const onReset = vi.fn();

    render(
      <InputParameters
        countryChanges={mockCountryChanges}
        countryFlags={mockCountryFlags}
        loading={false}
        error="Test error message"
        onUpdateCountryChange={onUpdateCountryChange}
        onRunAnalysis={onRunAnalysis}
        onReset={onReset}
      />
    );

    expect(screen.getByText('Test error message')).toBeInTheDocument();
  });

  it('should not display error when error is null', () => {
    const onUpdateCountryChange = vi.fn();
    const onRunAnalysis = vi.fn();
    const onReset = vi.fn();

    const { container } = render(
      <InputParameters
        countryChanges={mockCountryChanges}
        countryFlags={mockCountryFlags}
        loading={false}
        error={null}
        onUpdateCountryChange={onUpdateCountryChange}
        onRunAnalysis={onRunAnalysis}
        onReset={onReset}
      />
    );

    expect(container.querySelector('.error')).not.toBeInTheDocument();
  });

  it('should call onRunAnalysis when run button is clicked', () => {
    const onUpdateCountryChange = vi.fn();
    const onRunAnalysis = vi.fn();
    const onReset = vi.fn();

    render(
      <InputParameters
        countryChanges={mockCountryChanges}
        countryFlags={mockCountryFlags}
        loading={false}
        error={null}
        onUpdateCountryChange={onUpdateCountryChange}
        onRunAnalysis={onRunAnalysis}
        onReset={onReset}
      />
    );

    fireEvent.click(screen.getByText('Run Analysis'));
    expect(onRunAnalysis).toHaveBeenCalledTimes(1);
  });

  it('should call onReset when reset button is clicked', () => {
    const onUpdateCountryChange = vi.fn();
    const onRunAnalysis = vi.fn();
    const onReset = vi.fn();

    render(
      <InputParameters
        countryChanges={mockCountryChanges}
        countryFlags={mockCountryFlags}
        loading={false}
        error={null}
        onUpdateCountryChange={onUpdateCountryChange}
        onRunAnalysis={onRunAnalysis}
        onReset={onReset}
      />
    );

    fireEvent.click(screen.getByText('Reset'));
    expect(onReset).toHaveBeenCalledTimes(1);
  });
});
