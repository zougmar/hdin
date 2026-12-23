const Booking = require('../models/Booking');
const TravelGroup = require('../models/TravelGroup');
const { startOfDay, toISODate } = require('./bookingDates');

const ACTIVE_GROUP_STATUSES = ['planning', 'open', 'full', 'confirmed', 'in_progress'];

function groupCodeFromId(id) {
  return `GRP-${String(id).slice(-6).toUpperCase()}`;
}

function bookingReference(id) {
  return `GDT-${String(id).slice(-6).toUpperCase()}`;
}

async function occupiedSeats(groupId, excludeBookingId) {
  const filter = {
    group: groupId,
    status: { $ne: 'cancelled' },
  };
  if (excludeBookingId) filter._id = { $ne: excludeBookingId };
  const bookings = await Booking.find(filter).select('travelers');
  return bookings.reduce((total, booking) => total + Number(booking.travelers || 0), 0);
}

async function serializeGroup(group) {
  const doc = group.toObject ? group.toObject() : group;
  const occupied = await occupiedSeats(doc._id);
  const available = Math.max(Number(doc.maxCapacity || 0) - occupied, 0);
  return {
    ...doc,
    id: String(doc._id),
    occupiedSeats: occupied,
    availableSeats: available,
    assignedTravelers: occupied,
  };
}

async function refreshGroupCapacity(groupId) {
  if (!groupId) return null;
  const group = await TravelGroup.findById(groupId);
  if (!group || group.status === 'cancelled' || group.status === 'completed') return group;
  const occupied = await occupiedSeats(group._id);
  if (occupied >= group.maxCapacity && ['planning', 'open', 'confirmed'].includes(group.status)) {
    group.status = 'full';
    await group.save();
  } else if (group.status === 'full' && occupied < group.maxCapacity) {
    group.status = 'open';
    await group.save();
  }
  return group;
}

async function assignBookingToGroup(booking, group) {
  if (!booking) {
    const error = new Error('Booking not found');
    error.status = 404;
    throw error;
  }
  if (!group) {
    const error = new Error('Group not found');
    error.status = 404;
    throw error;
  }
  if (['cancelled', 'completed'].includes(group.status)) {
    const error = new Error('This group is no longer accepting travelers');
    error.status = 400;
    throw error;
  }
  if (booking.status === 'cancelled') {
    const error = new Error('Cancelled bookings cannot be assigned to a group');
    error.status = 400;
    throw error;
  }
  if (String(booking.tour) !== String(group.tour._id || group.tour)) {
    const error = new Error('This booking is for a different tour than the selected group');
    error.status = 400;
    throw error;
  }
  if (toISODate(booking.travelDate) !== toISODate(group.departureDate)) {
    const error = new Error('This booking departure date does not match the group departure date');
    error.status = 400;
    throw error;
  }

  const occupied = await occupiedSeats(group._id, booking._id);
  const nextOccupied = occupied + Number(booking.travelers || 0);
  if (nextOccupied > group.maxCapacity) {
    const error = new Error(
      `This group only has ${Math.max(group.maxCapacity - occupied, 0)} seat(s) left. ${booking.travelers} traveler(s) cannot be assigned.`
    );
    error.status = 400;
    throw error;
  }

  const previousGroup = booking.group;
  booking.group = group._id;
  await booking.save();
  if (previousGroup && String(previousGroup) !== String(group._id)) {
    await refreshGroupCapacity(previousGroup);
  }
  await refreshGroupCapacity(group._id);
  return booking;
}

async function unassignBookingFromGroup(booking) {
  if (!booking) {
    const error = new Error('Booking not found');
    error.status = 404;
    throw error;
  }
  const previousGroup = booking.group;
  booking.group = undefined;
  await booking.save();
  if (previousGroup) await refreshGroupCapacity(previousGroup);
  return booking;
}

function sameDay(a, b) {
  return toISODate(startOfDay(a)) === toISODate(startOfDay(b));
}

module.exports = {
  ACTIVE_GROUP_STATUSES,
  groupCodeFromId,
  bookingReference,
  occupiedSeats,
  serializeGroup,
  refreshGroupCapacity,
  assignBookingToGroup,
  unassignBookingFromGroup,
  sameDay,
};
