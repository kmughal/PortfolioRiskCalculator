import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { ErrorMessage } from './ErrorMessage';

describe('ErrorMessage', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.useRealTimers();
  });

  it('should render with provided message', () => {
    const onClose = vi.fn();
    render(<ErrorMessage message="Test error message" onClose={onClose} />);

    expect(screen.getByText('Validation Error')).toBeInTheDocument();
    expect(screen.getByText('Test error message')).toBeInTheDocument();
  });

  it('should render warning icon', () => {
    const onClose = vi.fn();
    render(<ErrorMessage message="Test error" onClose={onClose} />);

    expect(screen.getByText('⚠️')).toBeInTheDocument();
  });

  it('should call onClose when close button is clicked', () => {
    const onClose = vi.fn();
    render(<ErrorMessage message="Test error" onClose={onClose} />);

    const closeButton = screen.getByRole('button', { name: /close/i });
    fireEvent.click(closeButton);

    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('should call onClose when overlay is clicked', () => {
    const onClose = vi.fn();
    render(<ErrorMessage message="Test error" onClose={onClose} />);

    const overlay = screen.getByText('Test error').closest('.error-message-overlay');
    fireEvent.click(overlay!);

    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('should not call onClose when container is clicked', () => {
    const onClose = vi.fn();
    render(<ErrorMessage message="Test error" onClose={onClose} />);

    const container = screen.getByText('Test error').closest('.error-message-container');
    fireEvent.click(container!);

    expect(onClose).not.toHaveBeenCalled();
  });

  it('should auto-close after default duration (5000ms)', () => {
    const onClose = vi.fn();
    render(<ErrorMessage message="Test error" onClose={onClose} autoClose={true} />);

    expect(onClose).not.toHaveBeenCalled();

    vi.advanceTimersByTime(5000);

    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('should auto-close after custom duration', () => {
    const onClose = vi.fn();
    render(<ErrorMessage message="Test error" onClose={onClose} autoClose={true} duration={3000} />);

    vi.advanceTimersByTime(2999);
    expect(onClose).not.toHaveBeenCalled();

    vi.advanceTimersByTime(1);
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('should not auto-close when autoClose is false', () => {
    const onClose = vi.fn();
    render(<ErrorMessage message="Test error" onClose={onClose} autoClose={false} />);

    vi.advanceTimersByTime(10000);

    expect(onClose).not.toHaveBeenCalled();
  });

  it('should cleanup timer on unmount', () => {
    const onClose = vi.fn();
    const { unmount } = render(<ErrorMessage message="Test error" onClose={onClose} />);

    unmount();
    vi.advanceTimersByTime(5000);

    expect(onClose).not.toHaveBeenCalled();
  });

  it('should render all required CSS classes', () => {
    const onClose = vi.fn();
    render(<ErrorMessage message="Test error" onClose={onClose} />);

    expect(document.querySelector('.error-message-overlay')).toBeInTheDocument();
    expect(document.querySelector('.error-message-container')).toBeInTheDocument();
    expect(document.querySelector('.error-message-icon')).toBeInTheDocument();
    expect(document.querySelector('.error-message-content')).toBeInTheDocument();
    expect(document.querySelector('.error-message-title')).toBeInTheDocument();
    expect(document.querySelector('.error-message-text')).toBeInTheDocument();
    expect(document.querySelector('.error-message-close')).toBeInTheDocument();
  });
});
