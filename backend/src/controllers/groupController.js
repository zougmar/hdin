const TravelGroup = require('../models/TravelGroup');
const { GROUP_STATUSES } = require('../models/TravelGroup');
const Booking = require('../models/Booking');
const Tour = require('../models/Tour');
const Driver = require('../models/Driver');
const asyncHandler = require('../utils/asyncHandler');
const { startOfDay, addDays } = require('../utils/bookingDates');
const {
  groupCodeFromId,
  bookingReference,
  serializeGroup,
  assignBookingToGroup,
  unassignBookingFromGroup,
  refreshGroupCapacity,
  occupiedSeats,
  sameDay,
  ACTIVE_GROUP_STATUSES,
} = require('../utils/groups');

function tourTitleOf(tour) {
  if (!tour) return '';
  if (typeof tour.title === 'string') return tour.title;
  return tour.title?.en || '';
}

async function loadGroup(id) {
  return TravelGroup.findById(id).populate('tour', 'title slug durationDays destinationName images').populate('guide', 'name phone license');
}

async function groupBookings(groupId) {
  return Booking.find({ group: groupId })
    .populate('tour', 'title slug durationDays')
    .sort({ createdAt: 1 });
}

const listGroups = asyncHandler(async (req, res) => {
  const filter = {};
  if (req.query.status) filter.status = req.query.status;
  if (req.query.tour) filter.tour = req.query.tour;
  const groups = await TravelGroup.find(filter)
    .populate('tour', 'title slug durationDays destinationName images')
    .populate('guide', 'name phone')
    .sort({ departureDate: 1, createdAt: -1 });
  const serialized = await Promise.all(groups.map((group) => serializeGroup(group)));
  res.json(serialized);
});

const listAvailableGroups = asyncHandler(async (req, res) => {
  const { tour, date, travelers } = req.query;
  if (!tour || !date) return res.status(400).json({ message: 'Tour and departure date are required' });
  const groups = await TravelGroup.find({
    tour,
    status: { $in: ['planning', 'open', 'confirmed', 'full', 'in_progress'] },
  })
    .populate('tour', 'title slug durationDays destinationName')
    .populate('guide', 'name phone')
    .sort({ departureDate: 1 });

  const needed = Number(travelers || 1);
  const matched = [];
  for (const group of groups) {
    if (!sameDay(group.departureDate, date)) continue;
    const serialized = await serializeGroup(group);
    serialized.canAssign = serialized.availableSeats >= needed;
    matched.push(serialized);
  }
  res.json(matched);
});

const getGroup = asyncHandler(async (req, res) => {
  const group = await loadGroup(req.params.id);
  if (!group) return res.status(404).json({ message: 'Group not found' });
  const bookings = await groupBookings(group._id);
  const serialized = await serializeGroup(group);
  res.json({
    ...serialized,
    bookings: bookings.map((booking) => ({
      ...booking.toObject(),
      reference: bookingReference(booking._id),
    })),
  });
});

const createGroup = asyncHandler(async (req, res) => {
  const { name, tour, departureDate, returnDate, maxCapacity, guide, meetingPoint, status, notes } = req.body;
  if (!name || !tour || !departureDate || !maxCapacity) {
    return res.status(400).json({ message: 'Group name, tour, departure date and maximum capacity are required' });
  }
  const tourDoc = await Tour.findById(tour);
  if (!tourDoc) return res.status(404).json({ message: 'Tour not found' });
  if (guide) {
    const driver = await Driver.findById(guide);
    if (!driver) return res.status(404).json({ message: 'Guide not found' });
  }

  const start = startOfDay(departureDate);
  const end = returnDate ? startOfDay(returnDate) : addDays(start, Math.max((tourDoc.durationDays || 1) - 1, 0));
  const group = await TravelGroup.create({
    groupCode: `TMP-${Date.now()}`,
    name: name.trim(),
    tour: tourDoc._id,
    tourTitle: tourTitleOf(tourDoc),
    departureDate: start,
    returnDate: end,
    maxCapacity: Number(maxCapacity),
    guide: guide || undefined,
    meetingPoint: meetingPoint || '',
    status: GROUP_STATUSES.includes(status) ? status : 'planning',
    notes: notes || '',
  });
  group.groupCode = groupCodeFromId(group._id);
  await group.save();
  const populated = await loadGroup(group._id);
  res.status(201).json(await serializeGroup(populated));
});

const updateGroup = asyncHandler(async (req, res) => {
  const group = await TravelGroup.findById(req.params.id);
  if (!group) return res.status(404).json({ message: 'Group not found' });

  const occupied = await occupiedSeats(group._id);
  if (req.body.maxCapacity !== undefined && Number(req.body.maxCapacity) < occupied) {
    return res.status(400).json({
      message: `Maximum capacity cannot be lower than the ${occupied} traveler(s) already assigned`,
    });
  }

  ['name', 'meetingPoint', 'notes', 'status', 'guide'].forEach((field) => {
    if (req.body[field] !== undefined) group[field] = req.body[field] || (field === 'guide' ? undefined : req.body[field]);
  });
  if (req.body.maxCapacity !== undefined) group.maxCapacity = Number(req.body.maxCapacity);
  if (req.body.departureDate) group.departureDate = startOfDay(req.body.departureDate);
  if (req.body.returnDate) group.returnDate = startOfDay(req.body.returnDate);
  if (req.body.tour) {
    const tourDoc = await Tour.findById(req.body.tour);
    if (!tourDoc) return res.status(404).json({ message: 'Tour not found' });
    const assigned = await Booking.countDocuments({ group: group._id, status: { $ne: 'cancelled' } });
    if (assigned && String(group.tour) !== String(tourDoc._id)) {
      return res.status(400).json({ message: 'Remove assigned bookings before changing the group tour' });
    }
    group.tour = tourDoc._id;
    group.tourTitle = tourTitleOf(tourDoc);
  }
  if (req.body.status && !GROUP_STATUSES.includes(req.body.status)) {
    return res.status(400).json({ message: 'Invalid group status' });
  }

  await group.save();
  await refreshGroupCapacity(group._id);
  const populated = await loadGroup(group._id);
  res.json(await serializeGroup(populated));
});

const deleteGroup = asyncHandler(async (req, res) => {
  const group = await TravelGroup.findById(req.params.id);
  if (!group) return res.status(404).json({ message: 'Group not found' });
  await Booking.updateMany({ group: group._id }, { $unset: { group: 1 } });
  await group.deleteOne();
  res.json({ message: 'Group deleted. Assigned bookings were kept and unassigned.' });
});

const assignBooking = asyncHandler(async (req, res) => {
  const group = await TravelGroup.findById(req.params.id);
  const booking = await Booking.findById(req.body.bookingId);
  await assignBookingToGroup(booking, group);
  const populated = await loadGroup(group._id);
  const bookings = await groupBookings(group._id);
  res.json({
    ...(await serializeGroup(populated)),
    bookings: bookings.map((item) => ({ ...item.toObject(), reference: bookingReference(item._id) })),
  });
});

const unassignBooking = asyncHandler(async (req, res) => {
  const booking = await Booking.findById(req.body.bookingId || req.params.bookingId);
  if (!booking || String(booking.group) !== String(req.params.id)) {
    return res.status(404).json({ message: 'This booking is not assigned to the selected group' });
  }
  await unassignBookingFromGroup(booking);
  const populated = await loadGroup(req.params.id);
  const bookings = await groupBookings(req.params.id);
  res.json({
    ...(await serializeGroup(populated)),
    bookings: bookings.map((item) => ({ ...item.toObject(), reference: bookingReference(item._id) })),
  });
});

const moveBooking = asyncHandler(async (req, res) => {
  const booking = await Booking.findById(req.body.bookingId);
  const target = await TravelGroup.findById(req.body.targetGroupId);
  if (!booking || String(booking.group) !== String(req.params.id)) {
    return res.status(404).json({ message: 'This booking is not assigned to the selected group' });
  }
  await assignBookingToGroup(booking, target);
  const populated = await loadGroup(target._id);
  res.json(await serializeGroup(populated));
});

const updateAssignedTravelers = asyncHandler(async (req, res) => {
  const booking = await Booking.findById(req.params.bookingId);
  if (!booking || String(booking.group) !== String(req.params.id)) {
    return res.status(404).json({ message: 'This booking is not assigned to the selected group' });
  }
  const travelers = Number(req.body.travelers);
  if (!Number.isInteger(travelers) || travelers < 1 || travelers > 30) {
    return res.status(400).json({ message: 'Travelers must be a whole number between 1 and 30' });
  }
  const group = await TravelGroup.findById(req.params.id);
  const occupied = await occupiedSeats(group._id, booking._id);
  if (occupied + travelers > group.maxCapacity) {
    return res.status(400).json({
      message: `This group only has ${Math.max(group.maxCapacity - occupied, 0)} seat(s) left`,
    });
  }
  booking.travelers = travelers;
  booking.totalPrice = Number(booking.unitPrice || 0) * travelers;
  await booking.save();
  await refreshGroupCapacity(group._id);
  const populated = await loadGroup(group._id);
  const bookings = await groupBookings(group._id);
  res.json({
    ...(await serializeGroup(populated)),
    bookings: bookings.map((item) => ({ ...item.toObject(), reference: bookingReference(item._id) })),
  });
});

const groupStats = asyncHandler(async (req, res) => {
  const groups = await TravelGroup.find({ status: { $ne: 'cancelled' } });
  let availableSeats = 0;
  let activeGroups = 0;
  let fullGroups = 0;
  const today = startOfDay(new Date());
  let upcomingDepartures = 0;

  for (const group of groups) {
    const serialized = await serializeGroup(group);
    if (ACTIVE_GROUP_STATUSES.includes(group.status)) {
      activeGroups += 1;
      availableSeats += serialized.availableSeats;
    }
    if (group.status === 'full' || serialized.availableSeats === 0) fullGroups += 1;
    if (group.departureDate >= today && !['cancelled', 'completed'].includes(group.status)) upcomingDepartures += 1;
  }

  res.json({ activeGroups, fullGroups, availableSeats, upcomingDepartures });
});

module.exports = {
  listGroups,
  listAvailableGroups,
  getGroup,
  createGroup,
  updateGroup,
  deleteGroup,
  assignBooking,
  unassignBooking,
  moveBooking,
  updateAssignedTravelers,
  groupStats,
};
