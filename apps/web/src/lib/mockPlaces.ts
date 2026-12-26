import type { CreatePlaceInput, PlaceItemInput } from '@campusquest/shared';

export interface Place extends Required<CreatePlaceInput> {
  slug: string;
  items: (PlaceItemInput & { id: string })[];
}

// Mirrors placesData in apps/api/prisma/seed.ts. Place IDs are generated, so use slugs as keys.
export const mockPlaces: Place[] = [
  {
    slug: 'bh1-nescafe-night-canteen',
    name: 'BH-1 Nescafe & Night Canteen',
    description: 'Go-to late-night hostel canteen for hot Maggi, cold coffee, and post-lab snacks.',
    category: 'food',
    zone: 'Boys Hostel Zone',
    latitude: 25.4312,
    longitude: 81.7689,
    address: 'Near Boys Hostel 1, IIIT Allahabad',
    avgCostForTwo: 140,
    isLateNight: true,
    hours: [
      { dayOfWeek: 0, openTime: '18:00', closeTime: '03:30', crossesMidnight: true },
      { dayOfWeek: 1, openTime: '18:00', closeTime: '03:30', crossesMidnight: true },
      { dayOfWeek: 2, openTime: '18:00', closeTime: '03:30', crossesMidnight: true },
      { dayOfWeek: 3, openTime: '18:00', closeTime: '03:30', crossesMidnight: true },
      { dayOfWeek: 4, openTime: '18:00', closeTime: '03:30', crossesMidnight: true },
      { dayOfWeek: 5, openTime: '18:00', closeTime: '03:30', crossesMidnight: true },
      { dayOfWeek: 6, openTime: '18:00', closeTime: '03:30', crossesMidnight: true },
    ],
    items: [
      {
        id: 'seed-item-bh1-maggi',
        name: 'Cheese Masala Maggi',
        priceInr: 45,
        category: 'snacks',
        isVeg: true,
        isPopular: true,
      },
      {
        id: 'seed-item-bh1-coffee',
        name: 'Iced Cold Coffee',
        priceInr: 50,
        category: 'beverages',
        isVeg: true,
        isPopular: true,
      },
      {
        id: 'seed-item-bh1-bunmaska',
        name: 'Toasted Bun Maska',
        priceInr: 30,
        category: 'snacks',
        isVeg: true,
        isPopular: false,
      },
    ],
  },
  {
    slug: 'jhalwa-chauraha-chai-corner',
    name: 'Jhalwa Chauraha Chai & Samosa Corner',
    description:
      'Classic roadside tea stall outside the main gate for evening chai and hot samosas.',
    category: 'food',
    zone: 'Jhalwa',
    latitude: 25.4328,
    longitude: 81.7731,
    address: 'Jhalwa Chauraha, Prayagraj',
    avgCostForTwo: 60,
    isLateNight: false,
    hours: [
      { dayOfWeek: 1, openTime: '06:30', closeTime: '22:00', crossesMidnight: false },
      { dayOfWeek: 6, openTime: '06:30', closeTime: '22:00', crossesMidnight: false },
    ],
    items: [
      {
        id: 'seed-item-jhalwa-chai',
        name: 'Adrak Cutting Chai',
        priceInr: 15,
        category: 'beverages',
        isVeg: true,
        isPopular: true,
      },
      {
        id: 'seed-item-jhalwa-samosa',
        name: 'Aloo Samosa (2 pcs)',
        priceInr: 24,
        category: 'snacks',
        isVeg: true,
        isPopular: true,
      },
    ],
  },
  {
    slug: 'saraswati-gate-medical-store',
    name: 'Saraswati Gate Medical & Essentials',
    description: 'Late-evening pharmacy and daily essentials shop near the campus gate.',
    category: 'essentials',
    zone: 'Jhalwa',
    latitude: 25.4318,
    longitude: 81.7722,
    address: 'Saraswati Gate Road, Jhalwa',
    avgCostForTwo: 100,
    isLateNight: true,
    hours: [
      { dayOfWeek: 0, openTime: '08:00', closeTime: '01:00', crossesMidnight: true },
      { dayOfWeek: 1, openTime: '08:00', closeTime: '01:00', crossesMidnight: true },
      { dayOfWeek: 3, openTime: '08:00', closeTime: '01:00', crossesMidnight: true },
      { dayOfWeek: 5, openTime: '08:00', closeTime: '01:00', crossesMidnight: true },
    ],
    items: [
      {
        id: 'seed-item-med-ors',
        name: 'Electral ORS Pack',
        priceInr: 22,
        category: 'pharmacy',
        isVeg: true,
        isPopular: true,
      },
      {
        id: 'seed-item-med-aid',
        name: 'Bandage & Antiseptic Kit',
        priceInr: 65,
        category: 'pharmacy',
        isVeg: true,
        isPopular: false,
      },
    ],
  },
  {
    slug: 'iiita-health-centre',
    name: 'IIITA Health Centre & Ambulance Bay',
    description: '24/7 campus medical clinic and emergency ambulance dispatch point.',
    category: 'essentials',
    zone: 'IIITA Campus',
    latitude: 25.4304,
    longitude: 81.7695,
    address: 'Health Centre Building, IIIT Allahabad',
    avgCostForTwo: 0,
    isLateNight: true,
    hours: [{ dayOfWeek: 0, openTime: '00:00', closeTime: '23:59', crossesMidnight: false }],
    items: [],
  },
  {
    slug: 'iiita-central-library-night-room',
    name: 'IIITA Central Library (Night Reading Room)',
    description:
      'Quiet air-conditioned study hall with power outlets open past midnight during exams.',
    category: 'study',
    zone: 'IIITA Campus',
    latitude: 25.4294,
    longitude: 81.7706,
    address: 'Central Library Block, IIIT Allahabad, Devghat, Jhalwa',
    avgCostForTwo: 0,
    isLateNight: true,
    hours: [
      { dayOfWeek: 1, openTime: '08:00', closeTime: '02:00', crossesMidnight: true },
      { dayOfWeek: 2, openTime: '08:00', closeTime: '02:00', crossesMidnight: true },
      { dayOfWeek: 3, openTime: '08:00', closeTime: '02:00', crossesMidnight: true },
      { dayOfWeek: 4, openTime: '08:00', closeTime: '02:00', crossesMidnight: true },
      { dayOfWeek: 5, openTime: '08:00', closeTime: '02:00', crossesMidnight: true },
    ],
    items: [],
  },
  {
    slug: 'muktaangan-open-air-theatre',
    name: 'Muktaangan Open Air Theatre',
    description:
      'Heart of IIITA cultural nights, Effervescence events, and late-evening jam sessions.',
    category: 'hangout',
    zone: 'IIITA Campus',
    latitude: 25.4299,
    longitude: 81.7701,
    address: 'Central Plaza, IIIT Allahabad',
    avgCostForTwo: 0,
    isLateNight: true,
    hours: [{ dayOfWeek: 6, openTime: '00:00', closeTime: '23:59', crossesMidnight: false }],
    items: [],
  },
  {
    slug: 'admin-lecture-hall-complex',
    name: 'Lecture Hall Complex (CC-1 / CC-2)',
    description: 'Main academic labs, coding contest venues, and daytime classrooms.',
    category: 'campus',
    zone: 'IIITA Campus',
    latitude: 25.4288,
    longitude: 81.7712,
    address: 'Academic Block, IIIT Allahabad',
    avgCostForTwo: 0,
    isLateNight: false,
    hours: [{ dayOfWeek: 1, openTime: '08:00', closeTime: '21:00', crossesMidnight: false }],
    items: [],
  },
];

export function formatPriceRange(place: Place): string {
  const prices = place.items
    .map((item) => item.priceInr)
    .filter((price) => Number.isFinite(price) && price >= 0);

  if (!prices.length) {
    if (!Number.isFinite(place.avgCostForTwo) || place.avgCostForTwo <= 0) {
      return 'Free';
    }
    return `₹${place.avgCostForTwo} for two`;
  }

  const low = Math.min(...prices);
  const high = Math.max(...prices);
  if (low === 0 && high === 0) return 'Free';
  return low === high ? `₹${low}` : `₹${low}–₹${high}`;
}

// Local mode shows a sample evening, not live opening hours.
const sampleTime = { day: 1, time: '21:30' };
export const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const TIME_24H_PATTERN = /^([01]\d|2[0-3]):([0-5]\d)$/;

export function formatTime(time: string) {
  const match = TIME_24H_PATTERN.exec(time);
  if (!match) return time;
  const hour = Number(match[1]);
  return `${hour % 12 || 12}:${match[2]} ${hour < 12 ? 'AM' : 'PM'}`;
}

export const sampleTimeLabel = `Sample · ${days[sampleTime.day]}, ${formatTime(sampleTime.time)} IST`;

export function getPlaceStatus({ hours }: Place, { day, time } = sampleTime) {
  const yesterday = hours.find((row) => row.dayOfWeek === (day + 6) % 7);
  if (yesterday?.crossesMidnight && !yesterday.isClosed && time < yesterday.closeTime) {
    return 'Open';
  }

  const today = hours.find((row) => row.dayOfWeek === day);
  if (!today) return 'Hours unlisted';
  if (today.isClosed || time < today.openTime) return 'Closed';
  if (today.openTime === '00:00' && today.closeTime === '23:59') return 'Open';
  return today.crossesMidnight || time < today.closeTime ? 'Open' : 'Closed';
}
