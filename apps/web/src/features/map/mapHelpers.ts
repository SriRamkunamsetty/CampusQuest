import type { PlaceCategory } from '@campusquest/shared';
import type { Place } from '../../lib/mockPlaces';

export interface MapViewTarget {
  id: 'campus' | 'jhalwa-gate';
  label: string;
  lat: number;
  lng: number;
  zoom: number;
}

export const MAP_MIN_ZOOM = 13;
export const MAP_MAX_ZOOM = 19;

// Default view centered on the IIIT Allahabad campus (from Issue #183).
export const CAMPUS_VIEW: MapViewTarget = {
  id: 'campus',
  label: 'Campus',
  lat: 25.4294,
  lng: 81.7702,
  zoom: 16,
};

// IIIT Allahabad Gate No. 4 (user-specified destination for the Jhalwa Gate quick-jump).
export const JHALWA_GATE_VIEW: MapViewTarget = {
  id: 'jhalwa-gate',
  label: 'Jhalwa Gate',
  lat: 25.43306,
  lng: 81.76978,
  zoom: 17,
};

export const QUICK_JUMP_TARGETS: readonly MapViewTarget[] = [CAMPUS_VIEW, JHALWA_GATE_VIEW];

export const OSM_TILE_URL = 'https://tile.openstreetmap.org/{z}/{x}/{y}.png';
export const OSM_ATTRIBUTION =
  '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors';

export interface CategoryMarkerMeta {
  label: string;
  color: string;
  // Crisp 16x16 pixel SVG path (matches PixelIcon's integer grid style).
  iconPath: string;
}

// Colors match [data-place-category] accents in apps/web/src/features/eats/eats.css.
export const CATEGORY_MARKER_META: Record<PlaceCategory, CategoryMarkerMeta> = {
  food: {
    label: 'Food',
    color: '#ffb06c',
    iconPath: 'M1 1h2v4h1V1h2v4h1V1h2v6H7v1H6v7H4V8H3V7H1z M13 1h2v14h-2V9h-2V5h1V3h1z',
  },
  study: {
    label: 'Study',
    color: '#bdaaff',
    iconPath: 'M1 3h5v1h1v1h2V4h1V3h5v10h-5v1H9v1H7v-1H6v-1H1z M3 5v6h4v1h2v-1h4V5H9v1H7V5z',
  },
  essentials: {
    label: 'Essentials',
    color: '#6edec5',
    iconPath: 'M6 1h4v5h5v4h-5v5H6v-5H1V6h5z',
  },
  hangout: {
    label: 'Hangout',
    color: '#f59abb',
    iconPath: 'M7 1h2v3h2v2h4v2h-3v2h1v4h-3v-2H8v-1H6v1H5v2H2v-4h1V8H0V6h4V4h3z',
  },
  campus: {
    label: 'Campus',
    color: '#8acbff',
    iconPath: 'M7 1h2v2h4v2h2v2h-1v7h1v1H1v-1h1V7H1V5h2V3h4z M4 7v6h2V7z M7 7v6h2V7z M10 7v6h2V7z',
  },
};

export function hasValidCoordinates(
  place: Pick<Place, 'latitude' | 'longitude'>,
): place is Pick<Place, 'latitude' | 'longitude'> & { latitude: number; longitude: number } {
  const { latitude, longitude } = place;
  return (
    typeof latitude === 'number' &&
    typeof longitude === 'number' &&
    Number.isFinite(latitude) &&
    Number.isFinite(longitude) &&
    latitude >= -90 &&
    latitude <= 90 &&
    longitude >= -180 &&
    longitude <= 180
  );
}

export function getMappablePlaces(places: readonly Place[]): Place[] {
  return places.filter(hasValidCoordinates);
}

export function getMarkerAriaLabel(place: Pick<Place, 'name' | 'category'>): string {
  const categoryLabel = CATEGORY_MARKER_META[place.category].label;
  return `${place.name} (${categoryLabel})`;
}

// Escape text before placing it inside raw HTML strings used by Leaflet's L.divIcon.
export function escapeHtml(text: string): string {
  return text
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

export function buildCategoryMarkerHtml(category: PlaceCategory, ariaLabel?: string): string {
  const meta = CATEGORY_MARKER_META[category];
  const labelAttr = ariaLabel ? ` role="img" aria-label="${escapeHtml(ariaLabel)}"` : '';
  return [
    `<span class="campus-pin campus-pin--${category}" data-place-category="${category}"${labelAttr}>`,
    `<span class="campus-pin-body" style="--pin-color:${meta.color}">`,
    `<svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16" fill="currentColor" fill-rule="evenodd" shape-rendering="crispEdges">`,
    `<path d="${meta.iconPath}" />`,
    `</svg>`,
    `</span>`,
    `<span class="campus-pin-tip" aria-hidden="true"></span>`,
    `</span>`,
  ].join('');
}
