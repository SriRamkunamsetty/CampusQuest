const TIME_PATTERN = /^([01]\d|2[0-3]):([0-5]\d)$/;

function pad2(value: number): string {
  return String(value).padStart(2, '0');
}

export function parseTimeValue(value: string): { hour: string; minute: string } {
  const match = TIME_PATTERN.exec(value);
  if (!match) return { hour: '', minute: '' };
  return { hour: match[1] ?? '', minute: match[2] ?? '' };
}

export function formatTimeValue(hour: number, minute: number): string {
  const safeHour = ((hour % 24) + 24) % 24;
  const safeMinute = ((minute % 60) + 60) % 60;
  return `${pad2(safeHour)}:${pad2(safeMinute)}`;
}
