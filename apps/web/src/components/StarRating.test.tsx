// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import StarRating from './StarRating';

afterEach(cleanup);

describe('StarRating', () => {
  it('renders read-only image role when readOnly or onChange is omitted', () => {
    const { rerender } = render(<StarRating value={3.5} readOnly />);
    expect(screen.getByRole('img', { name: '3.5 out of 5 stars' })).toBeTruthy();
    expect(screen.queryByRole('radiogroup')).toBeNull();

    rerender(<StarRating value={4} />);
    expect(screen.getByRole('img', { name: '4 out of 5 stars' })).toBeTruthy();
    expect(screen.queryByRole('radio')).toBeNull();
  });

  it.each([
    [Number.NaN, '0 out of 5 stars'],
    [Number.POSITIVE_INFINITY, '0 out of 5 stars'],
    [Number.NEGATIVE_INFINITY, '0 out of 5 stars'],
    [-2, '0 out of 5 stars'],
    [9, '5 out of 5 stars'],
  ])('clamps non-finite or out-of-range value %s cleanly', (value, expectedLabel) => {
    render(<StarRating value={value} readOnly />);
    expect(screen.getByRole('img', { name: expectedLabel })).toBeTruthy();
  });

  it('supports clicking stars and keyboard navigation via userEvent', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<StarRating value={2} onChange={onChange} />);

    expect(screen.getByRole('radiogroup', { name: 'Your rating' })).toBeTruthy();
    const two = screen.getByRole('radio', { name: 'Rate 2 out of 5 stars' }) as HTMLInputElement;
    const four = screen.getByRole('radio', { name: 'Rate 4 out of 5 stars' }) as HTMLInputElement;
    expect(two.checked).toBe(true);
    expect(four.checked).toBe(false);

    await user.click(four);
    expect(onChange).toHaveBeenCalledWith(4);

    two.focus();
    await user.keyboard('{ArrowRight}');
    expect(onChange).toHaveBeenCalledWith(3);
  });

  it('applies size presets to rendered SVG stars', () => {
    const { container, rerender } = render(<StarRating value={3} readOnly size="sm" />);
    expect(container.querySelector('svg')?.getAttribute('width')).toBe('18');

    rerender(<StarRating value={3} readOnly size="md" />);
    expect(container.querySelector('svg')?.getAttribute('width')).toBe('26');

    rerender(<StarRating value={3} readOnly size="lg" />);
    expect(container.querySelector('svg')?.getAttribute('width')).toBe('36');
  });

  it('previews hovered rating for mouse pointer only and resets on leave', () => {
    const { container } = render(<StarRating value={1} onChange={vi.fn()} />);
    const labels = container.querySelectorAll('label');
    const star4Rect = () => labels[3]?.querySelector('rect')?.getAttribute('width');

    expect(star4Rect()).toBe('0');

    // Touch pointer should not activate sticky mouse hover preview.
    fireEvent.pointerEnter(labels[3]!, { pointerType: 'touch' });
    expect(star4Rect()).toBe('0');

    fireEvent.pointerEnter(labels[3]!, { pointerType: 'mouse' });
    expect(star4Rect()).toBe('18');

    fireEvent.pointerLeave(screen.getByRole('radiogroup'));
    expect(star4Rect()).toBe('0');
  });
});
