import { PLACE_CATEGORIES } from '@campusquest/shared';
import { describe, expect, it } from 'vitest';
import { formatPriceRange, getPlaceStatus, mockPlaces } from '../../lib/mockPlaces';
import {
  CAMPUS_VIEW,
  CATEGORY_MARKER_META,
  JHALWA_GATE_VIEW,
  MAP_MAX_ZOOM,
  MAP_MIN_ZOOM,
  QUICK_JUMP_TARGETS,
  buildCategoryMarkerHtml,
  escapeHtml,
  getMappablePlaces,
  getMarkerAriaLabel,
  hasValidCoordinates,
} from './mapHelpers';

describe('CategoryMarker helpers', () => {
  it('defines distinct colors and pixel icon paths for all five categories', () => {
    expect(PLACE_CATEGORIES).toHaveLength(5);

    const colors = PLACE_CATEGORIES.map((category) => CATEGORY_MARKER_META[category].color);
    const icons = PLACE_CATEGORIES.map((category) => CATEGORY_MARKER_META[category].iconPath);

    expect(new Set(colors).size).toBe(5);
    expect(new Set(icons).size).toBe(5);
  });

  it('builds distinct marker HTML with an accessible aria-label', () => {
    const htmlList = PLACE_CATEGORIES.map((category) =>
      buildCategoryMarkerHtml(category, `Test spot (${category})`),
    );

    expect(new Set(htmlList).size).toBe(5);

    for (const [index, category] of PLACE_CATEGORIES.entries()) {
      const html = htmlList[index];
      expect(html).toContain(`data-place-category="${category}"`);
      expect(html).toContain(CATEGORY_MARKER_META[category].color);
      expect(html).toContain(`aria-label="Test spot (${category})"`);
      expect(html).toContain('role="img"');
    }
  });

  it('escapes HTML characters in marker aria-labels', () => {
    expect(escapeHtml('BH-1 "Nescafe" & <Night> \'Canteen\'')).toBe(
      'BH-1 &quot;Nescafe&quot; &amp; &lt;Night&gt; &#39;Canteen&#39;',
    );

    const html = buildCategoryMarkerHtml('food', 'BH-1 & Night <Cafe>');
    expect(html).toContain('aria-label="BH-1 &amp; Night &lt;Cafe&gt;"');
    expect(html).not.toContain('<Cafe>');
  });

  it('formats marker aria-labels using the place name and category label', () => {
    const canteen = mockPlaces.find((place) => place.slug === 'bh1-nescafe-night-canteen');
    expect(canteen).toBeDefined();
    expect(getMarkerAriaLabel(canteen!)).toBe('BH-1 Nescafe & Night Canteen (Food)');
  });
});

describe('Map places and quick-jump helpers', () => {
  it('keeps all valid mockPlaces and covers every category', () => {
    const mappable = getMappablePlaces(mockPlaces);
    expect(mappable).toHaveLength(mockPlaces.length);

    const categoriesPresent = new Set(mappable.map((place) => place.category));
    for (const category of PLACE_CATEGORIES) {
      expect(categoriesPresent.has(category)).toBe(true);
    }

    for (const place of mappable) {
      expect(typeof formatPriceRange(place)).toBe('string');
      expect(['Open', 'Closed', 'Hours unlisted']).toContain(getPlaceStatus(place));
    }
  });

  it('filters out invalid or out-of-range coordinates', () => {
    expect(hasValidCoordinates({ latitude: 25.4294, longitude: 81.7702 })).toBe(true);
    expect(hasValidCoordinates({ latitude: Number.NaN, longitude: 81.7702 })).toBe(false);
    expect(hasValidCoordinates({ latitude: 25.4294, longitude: Number.POSITIVE_INFINITY })).toBe(
      false,
    );
    expect(hasValidCoordinates({ latitude: 95, longitude: 81.7702 })).toBe(false);
    expect(hasValidCoordinates({ latitude: 25.4294, longitude: -181 })).toBe(false);
  });

  it('provides Campus and Jhalwa Gate quick-jump views within zoom limits', () => {
    expect(QUICK_JUMP_TARGETS.map((target) => target.label)).toEqual(['Campus', 'Jhalwa Gate']);
    expect(CAMPUS_VIEW.lat).toBe(25.4294);
    expect(CAMPUS_VIEW.lng).toBe(81.7702);
    expect(JHALWA_GATE_VIEW.lat).toBeCloseTo(25.43306, 5);
    expect(JHALWA_GATE_VIEW.lng).toBeCloseTo(81.76978, 5);

    for (const target of QUICK_JUMP_TARGETS) {
      expect(target.zoom).toBeGreaterThanOrEqual(MAP_MIN_ZOOM);
      expect(target.zoom).toBeLessThanOrEqual(MAP_MAX_ZOOM);
    }
  });
});
