function startOfDay(value) {
  const date = new Date(value);
  date.setHours(0, 0, 0, 0);
  return date;
}

function addDays(value, days) {
  const date = startOfDay(value);
  date.setDate(date.getDate() + days);
  return date;
}

function toISODate(value) {
  const date = startOfDay(value);
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
}

function rangesOverlap(startA, endA, startB, endB) {
  return startOfDay(startA) <= startOfDay(endB) && startOfDay(startB) <= startOfDay(endA);
}

function bookingRange(booking) {
  const start = startOfDay(booking.travelDate || booking.startDate);
  const duration = Number(booking.tour?.durationDays || 1);
  const end = booking.returnDate || booking.endDate ? startOfDay(booking.returnDate || booking.endDate) : addDays(start, Math.max(duration - 1, 0));
  return { start, end: end < start ? start : end };
}

function remainingBalance(booking) {
  return Math.max(Number(booking.totalPrice || 0) - Number(booking.deposit || 0), 0);
}

module.exports = {
  startOfDay,
  addDays,
  toISODate,
  rangesOverlap,
  bookingRange,
  remainingBalance,
};
