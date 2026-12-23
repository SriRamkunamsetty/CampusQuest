import type { PlaceHourInput } from './schemas/place.js';

export type PlaceHours = readonly PlaceHourInput[];
export type DateInput = Date | string | number;

interface WeeklyWindow {
  start: number;
  end: number;
}

interface NormalizedSchedule {
  is24x7: boolean;
  windows: WeeklyWindow[];
}

const MINUTES_PER_DAY = 1440;
const MINUTES_PER_WEEK = 7 * MINUTES_PER_DAY; // 10080
const IST_OFFSET_MS = 330 * 60 * 1000; // Asia/Kolkata is fixed UTC+5:30 (no DST)
const TIME_PATTERN = /^([01]\d|2[0-3]):([0-5]\d)$/;
const DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] as const;

function toIstLocation(date: DateInput): { day: number; weekMinute: number } {
  const ms = date instanceof Date ? date.getTime() : new Date(date).getTime();
  if (Number.isNaN(ms)) {
    throw new RangeError('Invalid date');
  }

  // Shift epoch ms by +5:30 and read UTC fields so results never depend on host TZ.
  const ist = new Date(ms + IST_OFFSET_MS);
  const day = ist.getUTCDay();
  const minuteOfDay = ist.getUTCHours() * 60 + ist.getUTCMinutes();
  return {
    day,
    weekMinute: day * MINUTES_PER_DAY + minuteOfDay,
  };
}

function parseTimeMinutes(value: string): number {
  const match = TIME_PATTERN.exec(value);
  if (!match) {
    throw new RangeError(`Invalid 24-hour time: ${value}`);
  }
  return Number(match[1]) * 60 + Number(match[2]);
}

function formatMinuteOfDay(minute: number): string {
  const normalized = ((minute % MINUTES_PER_DAY) + MINUTES_PER_DAY) % MINUTES_PER_DAY;
  const hour24 = Math.floor(normalized / 60);
  const mins = normalized % 60;
  const period = hour24 < 12 ? 'AM' : 'PM';
  const hour12 = hour24 % 12 || 12;
  return `${hour12}:${String(mins).padStart(2, '0')} ${period}`;
}

function buildSchedule(placeHours: PlaceHours | null | undefined): NormalizedSchedule {
  if (!placeHours?.length) {
    return { is24x7: false, windows: [] };
  }

  const segments: WeeklyWindow[] = [];

  for (const row of placeHours) {
    if (row.isClosed) continue;
    if (!Number.isInteger(row.dayOfWeek) || row.dayOfWeek < 0 || row.dayOfWeek > 6) {
      throw new RangeError(`Invalid dayOfWeek: ${row.dayOfWeek}`);
    }

    const openMin = parseTimeMinutes(row.openTime);
    const closeMin = parseTimeMinutes(row.closeTime);
    const dayStart = row.dayOfWeek * MINUTES_PER_DAY;

    // The schema disallows equal open/close times, so 00:00-23:59 represents a full 24h day.
    const isFullDay = row.openTime === '00:00' && row.closeTime === '23:59' && !row.crossesMidnight;

    let start = dayStart + openMin;
    let end: number;

    if (isFullDay) {
      start = dayStart;
      end = dayStart + MINUTES_PER_DAY;
    } else if (row.crossesMidnight || closeMin < openMin) {
      end = dayStart + MINUTES_PER_DAY + closeMin;
    } else if (closeMin > openMin) {
      end = dayStart + closeMin;
    } else {
      continue;
    }

    if (end <= MINUTES_PER_WEEK) {
      segments.push({ start, end });
    } else {
      segments.push({ start, end: MINUTES_PER_WEEK });
      segments.push({ start: 0, end: end - MINUTES_PER_WEEK });
    }
  }

  if (segments.length === 0) {
    return { is24x7: false, windows: [] };
  }

  segments.sort((a, b) => a.start - b.start || a.end - b.end);

  const merged: WeeklyWindow[] = [];
  for (const seg of segments) {
    const prev = merged[merged.length - 1];
    if (prev && seg.start <= prev.end) {
      prev.end = Math.max(prev.end, seg.end);
    } else {
      merged.push({ ...seg });
    }
  }

  const first = merged[0]!;
  if (merged.length === 1 && first.start === 0 && first.end === MINUTES_PER_WEEK) {
    return { is24x7: true, windows: merged };
  }

  // Wrap Saturday midnight spillover into Sunday 00:00 when touching/overlapping.
  const last = merged[merged.length - 1]!;
  if (merged.length > 1 && first.start === 0 && last.end === MINUTES_PER_WEEK) {
    last.end = MINUTES_PER_WEEK + first.end;
    merged.shift();
  }

  return { is24x7: false, windows: merged };
}

function findActiveWindow(
  windows: readonly WeeklyWindow[],
  weekMinute: number,
): { window: WeeklyWindow; minute: number } | null {
  for (const window of windows) {
    if (weekMinute >= window.start && weekMinute < window.end) {
      return { window, minute: weekMinute };
    }
    const wrappedMinute = weekMinute + MINUTES_PER_WEEK;
    if (wrappedMinute >= window.start && wrappedMinute < window.end) {
      return { window, minute: wrappedMinute };
    }
  }
  return null;
}

/**
 * Returns whether a place is open at `date` in IST (Asia/Kolkata, UTC+5:30).
 * Uses half-open [open, close) windows and supports overnight spillover across days.
 */
export function isOpenAt(
  placeHours: PlaceHours | null | undefined,
  date: DateInput = new Date(),
): boolean {
  const { weekMinute } = toIstLocation(date);
  const { is24x7, windows } = buildSchedule(placeHours);

  if (is24x7) return true;
  if (windows.length === 0) return false;

  return findActiveWindow(windows, weekMinute) !== null;
}

/**
 * Returns a human-readable next opening/closing transition in IST,
 * `"Open 24 hours"` for continuous 24/7 schedules, or `null` if no open windows exist.
 */
export function getNextStatusChange(
  placeHours: PlaceHours | null | undefined,
  date: DateInput = new Date(),
): string | null {
  const { day, weekMinute } = toIstLocation(date);
  const { is24x7, windows } = buildSchedule(placeHours);

  if (is24x7) return 'Open 24 hours';
  if (windows.length === 0) return null;

  const active = findActiveWindow(windows, weekMinute);
  if (active) {
    const closeMinute = active.window.end;
    const remaining = closeMinute - active.minute;
    const closeTime = formatMinuteOfDay(closeMinute);

    if (remaining <= MINUTES_PER_DAY) {
      return `Closes at ${closeTime}`;
    }

    const closeDay = Math.floor((closeMinute % MINUTES_PER_WEEK) / MINUTES_PER_DAY);
    return `Closes ${DAY_NAMES[closeDay]} at ${closeTime}`;
  }

  const nextWindow = windows.find((window) => window.start > weekMinute);
  const nextStart = nextWindow ? nextWindow.start : windows[0]!.start + MINUTES_PER_WEEK;
  const openTime = formatMinuteOfDay(nextStart);
  const nextDay = Math.floor((nextStart % MINUTES_PER_WEEK) / MINUTES_PER_DAY);
  const isLaterToday = nextStart - weekMinute < MINUTES_PER_DAY && nextDay === day;

  return isLaterToday ? `Opens at ${openTime}` : `Opens ${DAY_NAMES[nextDay]} at ${openTime}`;
}
