import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import { CountryInput } from './CountryInput';

describe('CountryInput', () => {
  it('should render country input with flag and label', () => {
    render(
      <CountryInput
        country="GB"
        flag="🇬🇧"
        value={0}
        onChange={vi.fn()}
      />
    );

    expect(screen.getByLabelText(/🇬🇧 GB/)).toBeInTheDocument();
    expect(screen.getByRole('spinbutton')).toHaveValue(0);
  });

  it('should call onChange when value changes', async () => {
    const handleChange = vi.fn();

    render(
      <CountryInput
        country="US"
        flag="🇺🇸"
        value={0}
        onChange={handleChange}
      />
    );

    const input = screen.getByRole('spinbutton') as HTMLInputElement;

    fireEvent.change(input, { target: { value: '-5.5' } });

    expect(handleChange).toHaveBeenCalledWith(-5.5);
  });

  it('should display current value', () => {
    render(
      <CountryInput
        country="DE"
        flag="🇩🇪"
        value={10.25}
        onChange={vi.fn()}
      />
    );

    expect(screen.getByRole('spinbutton')).toHaveValue(10.25);
  });

  it('should handle zero value', async () => {
    const user = userEvent.setup();
    const handleChange = vi.fn();

    render(
      <CountryInput
        country="FR"
        flag="🇫🇷"
        value={5}
        onChange={handleChange}
      />
    );

    const input = screen.getByRole('spinbutton');
    await user.clear(input);

    expect(handleChange).toHaveBeenCalledWith(0);
  });

  it('should have correct input attributes', () => {
    render(
      <CountryInput
        country="SG"
        flag="🇸🇬"
        value={0}
        onChange={vi.fn()}
      />
    );

    const input = screen.getByRole('spinbutton');
    expect(input).toHaveAttribute('type', 'number');
    expect(input).toHaveAttribute('step', '0.01');
    expect(input).toHaveAttribute('id', 'input-SG');
  });
});
