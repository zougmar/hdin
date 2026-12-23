export const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export function startOfDay(value) {
  const date = new Date(value);
  date.setHours(0, 0, 0, 0);
  return date;
}

export function toISODate(value) {
  const date = startOfDay(value);
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
}

export function addDays(value, days) {
  const date = startOfDay(value);
  date.setDate(date.getDate() + days);
  return date;
}

export function monthMatrix(cursor) {
  const first = new Date(cursor.getFullYear(), cursor.getMonth(), 1);
  const startOffset = (first.getDay() + 6) % 7;
  const start = addDays(first, -startOffset);
  return Array.from({ length: 42 }, (_, index) => addDays(start, index));
}

export function weekDays(cursor) {
  const startOffset = (cursor.getDay() + 6) % 7;
  const start = addDays(cursor, -startOffset);
  return Array.from({ length: 7 }, (_, index) => addDays(start, index));
}

export function eventOccursOn(item, day) {
  const key = toISODate(day);
  return item.start <= key && item.end >= key;
}

export function eventTone(item) {
  if (item.status === 'cancelled') return 'bg-red-50 text-red-700';
  if (item.eventType === 'departure') return 'bg-sky-50 text-sky-800';
  if (item.eventType === 'arrival' || item.eventType === 'pickup') return 'bg-violet-50 text-violet-800';
  if (item.status === 'pending') return 'bg-amber-50 text-amber-800';
  return 'bg-emerald-50 text-emerald-800';
}

export function eventDot(item) {
  if (item.status === 'cancelled') return 'bg-red-500';
  if (item.eventType === 'departure') return 'bg-sky-500';
  if (item.eventType === 'arrival' || item.eventType === 'pickup') return 'bg-violet-500';
  if (item.status === 'pending') return 'bg-amber-400';
  return 'bg-emerald-500';
}

export function statusTone(status) {
  if (status === 'confirmed') return 'bg-emerald-50 text-emerald-700';
  if (status === 'cancelled') return 'bg-red-50 text-red-600';
  return 'bg-amber-50 text-amber-700';
}

export function formatMoney(amount, currency = 'EUR') {
  return `${Number(amount || 0).toLocaleString()} ${currency}`;
}

export function formatDay(value) {
  if (!value) return '—';
  return new Date(value).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
}

export function tourCover(tour) {
  return tour?.images?.find((image) => image.isCover)?.url || tour?.images?.[0]?.url || '';
}
