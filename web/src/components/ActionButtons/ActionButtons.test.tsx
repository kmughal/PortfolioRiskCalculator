import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { ActionButtons } from './ActionButtons';

describe('ActionButtons', () => {
  it('should render run and reset buttons', () => {
    const onRunAnalysis = vi.fn();
    const onReset = vi.fn();

    render(<ActionButtons onRunAnalysis={onRunAnalysis} onReset={onReset} loading={false} />);

    expect(screen.getByText('Run Analysis')).toBeInTheDocument();
    expect(screen.getByText('Reset')).toBeInTheDocument();
  });

  it('should call onRunAnalysis when run button is clicked', () => {
    const onRunAnalysis = vi.fn();
    const onReset = vi.fn();

    render(<ActionButtons onRunAnalysis={onRunAnalysis} onReset={onReset} loading={false} />);

    fireEvent.click(screen.getByText('Run Analysis'));
    expect(onRunAnalysis).toHaveBeenCalledTimes(1);
  });

  it('should call onReset when reset button is clicked', () => {
    const onRunAnalysis = vi.fn();
    const onReset = vi.fn();

    render(<ActionButtons onRunAnalysis={onRunAnalysis} onReset={onReset} loading={false} />);

    fireEvent.click(screen.getByText('Reset'));
    expect(onReset).toHaveBeenCalledTimes(1);
  });

  it('should disable run button when loading', () => {
    const onRunAnalysis = vi.fn();
    const onReset = vi.fn();

    render(<ActionButtons onRunAnalysis={onRunAnalysis} onReset={onReset} loading={true} />);

    const runButton = screen.getByText('Running...');
    expect(runButton).toBeDisabled();
  });

  it('should show "Running..." text when loading', () => {
    const onRunAnalysis = vi.fn();
    const onReset = vi.fn();

    render(<ActionButtons onRunAnalysis={onRunAnalysis} onReset={onReset} loading={true} />);

    expect(screen.getByText('Running...')).toBeInTheDocument();
    expect(screen.queryByText('Run Analysis')).not.toBeInTheDocument();
  });
});
