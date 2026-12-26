// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { mockPlaces, type Place } from '../../lib/mockPlaces';
import PlaceCard, { PlaceBadges } from './PlaceCard';

afterEach(cleanup);

function getPlace(slug: string): Place {
  const found = mockPlaces.find((p) => p.slug === slug);
  if (!found) throw new Error(`Missing mock place: ${slug}`);
  return found;
}

describe('PlaceBadges', () => {
  it('renders category and status text for open, closed, and unlisted schedules', () => {
    const openPlace = getPlace('bh1-nescafe-night-canteen');
    const { rerender } = render(<PlaceBadges place={openPlace} />);
    expect(screen.getByText('food')).toBeTruthy();
    expect(screen.getByText('Open')).toBeTruthy();

    const closedPlace: Place = {
      ...openPlace,
      hours: [{ dayOfWeek: 1, openTime: '22:00', closeTime: '23:00' }],
    };
    rerender(<PlaceBadges place={closedPlace} />);
    expect(screen.getByText('Closed')).toBeTruthy();

    const unlistedPlace: Place = { ...openPlace, hours: [] };
    rerender(<PlaceBadges place={unlistedPlace} />);
    expect(screen.getByText('Hours unlisted')).toBeTruthy();
  });
});

describe('PlaceCard', () => {
  it('renders place info, price range, dialog trigger attribute, and fires onSelect', async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();
    const canteen = getPlace('bh1-nescafe-night-canteen');

    render(<PlaceCard place={canteen} onSelect={onSelect} />);

    const card = screen.getByRole('button', { name: /BH-1 Nescafe & Night Canteen/i });
    expect(card.getAttribute('aria-haspopup')).toBe('dialog');
    expect(card.getAttribute('data-place-category')).toBe('food');
    expect(screen.getByText('Boys Hostel Zone')).toBeTruthy();
    expect(screen.getByText('₹30–₹50')).toBeTruthy();

    await user.click(card);
    expect(onSelect).toHaveBeenCalledTimes(1);
  });

  it('falls back to default artwork without crashing for unknown slugs', () => {
    const customPlace: Place = {
      ...getPlace('iiita-central-library-night-room'),
      slug: 'brand-new-spot',
      name: 'New Study Nook',
    };

    const { container } = render(<PlaceCard place={customPlace} onSelect={vi.fn()} />);
    expect(screen.getByText('New Study Nook')).toBeTruthy();
    expect(screen.getByText('Free')).toBeTruthy();
    expect(container.querySelector('.place-art img')).toBeTruthy();
  });
});
