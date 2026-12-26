import { createPlaceSchema } from '@campusquest/shared';
import { describe, expect, it } from 'vitest';
import { formatPriceRange, formatTime, getPlaceStatus, mockPlaces } from './mockPlaces';

function bySlug(slug: string) {
  const place = mockPlaces.find((entry) => entry.slug === slug);
  if (!place) throw new Error(`Missing place: ${slug}`);
  return place;
}

describe('mock places', () => {
  it('provides seven unique places that satisfy the shared schema', () => {
    expect(mockPlaces).toHaveLength(7);
    expect(new Set(mockPlaces.map((place) => place.slug)).size).toBe(7);
    for (const place of mockPlaces) createPlaceSchema.parse(place);
  });

  it('shows menu prices or falls back to the cost for two', () => {
    const cafe = bySlug('bh1-nescafe-night-canteen');
    expect(formatPriceRange(cafe)).toBe('₹30–₹50');
    expect(formatPriceRange({ ...cafe, items: cafe.items.slice(0, 1) })).toBe('₹45');
    expect(formatPriceRange({ ...cafe, items: [] })).toBe('₹140 for two');
    expect(formatPriceRange(bySlug('iiita-central-library-night-room'))).toBe('Free');
  });

  it('includes opening time and excludes closing time', () => {
    const chai = bySlug('jhalwa-chauraha-chai-corner');
    expect(getPlaceStatus(chai, { day: 1, time: '06:30' })).toBe('Open');
    expect(getPlaceStatus(chai, { day: 1, time: '22:00' })).toBe('Closed');
  });

  it('carries Friday hours into Saturday even without a Saturday row', () => {
    const library = bySlug('iiita-central-library-night-room');
    expect(getPlaceStatus(library, { day: 6, time: '01:59' })).toBe('Open');
    expect(getPlaceStatus(library, { day: 6, time: '02:00' })).toBe('Hours unlisted');
  });

  it('distinguishes missing hours from a full day', () => {
    const centre = bySlug('iiita-health-centre');
    expect(getPlaceStatus(centre, { day: 0, time: '23:59' })).toBe('Open');
    expect(getPlaceStatus(centre, { day: 1, time: '00:00' })).toBe('Hours unlisted');
  });

  it('handles overnight spillover into an explicitly closed next day and ignores closed overnight rows', () => {
    const base = bySlug('jhalwa-chauraha-chai-corner');
    const spilloverIntoClosed = {
      ...base,
      hours: [
        { dayOfWeek: 1, openTime: '19:00', closeTime: '03:00', crossesMidnight: true },
        { dayOfWeek: 2, openTime: '00:00', closeTime: '00:00', isClosed: true },
      ],
    };
    expect(getPlaceStatus(spilloverIntoClosed, { day: 2, time: '02:30' })).toBe('Open');
    expect(getPlaceStatus(spilloverIntoClosed, { day: 2, time: '03:00' })).toBe('Closed');

    const closedOvernight = {
      ...base,
      hours: [
        { dayOfWeek: 1, openTime: '19:00', closeTime: '03:00', crossesMidnight: true, isClosed: true },
      ],
    };
    expect(getPlaceStatus(closedOvernight, { day: 2, time: '01:00' })).toBe('Hours unlisted');
  });
});

describe('formatPriceRange edge cases', () => {
  const cafe = bySlug('bh1-nescafe-night-canteen');

  it('handles unsorted/reversed price arrays and equal prices', () => {
    expect(
      formatPriceRange({
        ...cafe,
        items: [
          { id: 'a', name: 'Combo', priceInr: 120 },
          { id: 'b', name: 'Chai', priceInr: 15 },
          { id: 'c', name: 'Maggi', priceInr: 50 },
        ],
      }),
    ).toBe('₹15–₹120');

    expect(
      formatPriceRange({
        ...cafe,
        items: [
          { id: 'a', name: 'Tea', priceInr: 20 },
          { id: 'b', name: 'Coffee', priceInr: 20 },
        ],
      }),
    ).toBe('₹20');
  });

  it('handles free/zero-priced items and mixed free + paid ranges', () => {
    expect(
      formatPriceRange({
        ...cafe,
        avgCostForTwo: 0,
        items: [{ id: 'a', name: 'Water', priceInr: 0 }],
      }),
    ).toBe('Free');

    expect(
      formatPriceRange({
        ...cafe,
        items: [
          { id: 'a', name: 'Water', priceInr: 0 },
          { id: 'b', name: 'Coffee', priceInr: 50 },
        ],
      }),
    ).toBe('₹0–₹50');
  });

  it('ignores non-finite and negative prices gracefully', () => {
    expect(
      formatPriceRange({
        ...cafe,
        avgCostForTwo: 0,
        items: [
          { id: 'a', name: 'Bad', priceInr: Number.NaN },
          { id: 'b', name: 'Neg', priceInr: -10 },
        ],
      }),
    ).toBe('Free');

    expect(
      formatPriceRange({
        ...cafe,
        items: [
          { id: 'a', name: 'Bad', priceInr: Number.NaN },
          { id: 'b', name: 'Good', priceInr: 40 },
        ],
      }),
    ).toBe('₹40');

    expect(formatPriceRange({ ...cafe, items: [], avgCostForTwo: -50 })).toBe('Free');
  });
});

describe('formatTime edge cases', () => {
  it.each([
    ['00:00', '12:00 AM'],
    ['00:05', '12:05 AM'],
    ['06:30', '6:30 AM'],
    ['11:59', '11:59 AM'],
    ['12:00', '12:00 PM'],
    ['13:05', '1:05 PM'],
    ['23:59', '11:59 PM'],
  ])('formats valid 24-hour time %s as %s', (input, expected) => {
    expect(formatTime(input)).toBe(expected);
  });

  it.each(['', 'invalid', '9:30', '24:00', '12:60'])(
    'returns malformed time input %j unchanged instead of producing NaN/AM-PM garbage',
    (input) => {
      expect(formatTime(input)).toBe(input);
    },
  );
});
