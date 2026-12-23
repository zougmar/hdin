const Booking = require('../models/Booking');
const CalendarEvent = require('../models/CalendarEvent');
const Tour = require('../models/Tour');
const Driver = require('../models/Driver');
const Vehicle = require('../models/Vehicle');
const HomepageContent = require('../models/HomepageContent');
const WebsiteSettings = require('../models/WebsiteSettings');
const asyncHandler = require('../utils/asyncHandler');
const { CURRENCIES, convertAmount, emptyCurrencyTotals } = require('../utils/currency');
const {
  startOfDay,
  addDays,
  toISODate,
  rangesOverlap,
  bookingRange,
  remainingBalance,
} = require('../utils/bookingDates');

const BOOKING_FIELDS = [
  'customerName',
  'email',
  'phone',
  'customerPhoto',
  'tour',
  'travelDate',
  'returnDate',
  'startTime',
  'eventType',
  'travelers',
  'currency',
  'deposit',
  'notes',
  'internalNotes',
  'language',
  'driver',
  'vehicle',
  'hotelName',
  'hotelCheckIn',
  'hotelCheckOut',
  'campName',
  'campCheckIn',
  'campCheckOut',
  'status',
];

async function ensureFleet() {
  const drivers = [
    { name: 'Youssef Amrani', phone: '+212 661 000 111', license: 'MA-DRV-1042' },
    { name: 'Fatima Zahra', phone: '+212 662 000 222', license: 'MA-DRV-2088' },
  ];
  const vehicles = [
    { name: 'Toyota Land Cruiser', plate: 'GDT-401', seats: 4, type: '4x4' },
    { name: 'Mercedes Sprinter', plate: 'GDT-808', seats: 12, type: 'van' },
  ];

  await Promise.all([
    ...drivers.map((driver) => Driver.updateOne({ name: driver.name }, { $setOnInsert: driver }, { upsert: true })),
    ...vehicles.map((vehicle) => Vehicle.updateOne({ name: vehicle.name }, { $setOnInsert: vehicle }, { upsert: true })),
  ]);

  const [driverDocs, vehicleDocs] = await Promise.all([Driver.find().sort({ createdAt: 1 }), Vehicle.find().sort({ createdAt: 1 })]);
  const seenDrivers = new Set();
  const seenVehicles = new Set();
  await Promise.all([
    ...driverDocs.map((driver) => {
      if (seenDrivers.has(driver.name)) return Driver.findByIdAndDelete(driver._id);
      seenDrivers.add(driver.name);
      return null;
    }),
    ...vehicleDocs.map((vehicle) => {
      if (seenVehicles.has(vehicle.name)) return Vehicle.findByIdAndDelete(vehicle._id);
      seenVehicles.add(vehicle.name);
      return null;
    }),
  ]);
}

function tourTitleOf(tour, fallback = '') {
  if (!tour) return fallback;
  if (typeof tour.title === 'string') return tour.title;
  return tour.title?.en || fallback;
}

function destinationOf(tour, fallback = '') {
  if (fallback) return fallback;
  if (!tour) return '';
  if (typeof tour.destinationName === 'string') return tour.destinationName;
  return tour.destinationName?.en || tour.destination?.name?.en || '';
}

function serializeBooking(booking) {
  const range = bookingRange(booking);
  const remaining = remainingBalance(booking);
  return {
    id: String(booking._id),
    source: 'booking',
    title: booking.tourTitle || tourTitleOf(booking.tour, 'Desert tour'),
    eventType: booking.eventType || 'tour',
    start: toISODate(range.start),
    end: toISODate(range.end),
    startTime: booking.startTime || '08:00',
    customerName: booking.customerName,
    email: booking.email,
    phone: booking.phone,
    customerPhoto: booking.customerPhoto || { url: '', publicId: '' },
    tourId: booking.tour?._id ? String(booking.tour._id) : String(booking.tour || ''),
    tourTitle: booking.tourTitle || tourTitleOf(booking.tour),
    destinationName: destinationOf(booking.tour, booking.destinationName),
    travelers: booking.travelers,
    currency: booking.currency,
    unitPrice: booking.unitPrice,
    totalPrice: booking.totalPrice,
    deposit: booking.deposit || 0,
    remaining,
    notes: booking.notes || '',
    internalNotes: booking.internalNotes || '',
    language: booking.language,
    driver: booking.driver
      ? { id: String(booking.driver._id || booking.driver), name: booking.driver.name || '', phone: booking.driver.phone || '' }
      : null,
    vehicle: booking.vehicle
      ? {
          id: String(booking.vehicle._id || booking.vehicle),
          name: booking.vehicle.name || '',
          plate: booking.vehicle.plate || '',
          seats: booking.vehicle.seats || 0,
        }
      : null,
    firstName: booking.firstName || '',
    lastName: booking.lastName || '',
    whatsapp: booking.whatsapp || '',
    nationality: booking.nationality || '',
    countryOfResidence: booking.countryOfResidence || '',
    pickupLocation: booking.pickupLocation || '',
    specialRequests: booking.specialRequests || '',
    group: booking.group
      ? { id: String(booking.group._id || booking.group), name: booking.group.name || '', groupCode: booking.group.groupCode || '' }
      : null,
    hotelName: booking.hotelName || '',
    hotelCheckIn: booking.hotelCheckIn || null,
    hotelCheckOut: booking.hotelCheckOut || null,
    campName: booking.campName || '',
    campCheckIn: booking.campCheckIn || null,
    campCheckOut: booking.campCheckOut || null,
    status: booking.status,
    createdAt: booking.createdAt,
  };
}

function serializeEvent(event) {
  return {
    id: String(event._id),
    source: 'event',
    title: event.title,
    eventType: event.eventType || 'private',
    start: toISODate(event.startDate),
    end: toISODate(event.endDate || event.startDate),
    startTime: event.startTime || '09:00',
    customerName: event.customerName || '',
    email: event.email || '',
    phone: event.phone || '',
    customerPhoto: { url: '', publicId: '' },
    tourId: '',
    tourTitle: event.title,
    destinationName: event.destinationName || '',
    travelers: event.travelers || 1,
    currency: 'MAD',
    unitPrice: 0,
    totalPrice: 0,
    deposit: 0,
    remaining: 0,
    notes: event.notes || '',
    internalNotes: event.internalNotes || '',
    language: 'en',
    driver: event.driver
      ? { id: String(event.driver._id || event.driver), name: event.driver.name || '', phone: event.driver.phone || '' }
      : null,
    vehicle: event.vehicle
      ? {
          id: String(event.vehicle._id || event.vehicle),
          name: event.vehicle.name || '',
          plate: event.vehicle.plate || '',
          seats: event.vehicle.seats || 0,
        }
      : null,
    hotelName: event.hotelName || '',
    hotelCheckIn: null,
    hotelCheckOut: null,
    campName: event.campName || '',
    campCheckIn: null,
    campCheckOut: null,
    status: event.status,
    createdAt: event.createdAt,
  };
}

function detectConflicts(items) {
  const active = items.filter((item) => item.status !== 'cancelled');
  return items.map((item) => {
    if (item.status === 'cancelled') return { ...item, conflicts: [] };
    const conflicts = [];
    active.forEach((other) => {
      if (other.id === item.id && other.source === item.source) return;
      if (!rangesOverlap(item.start, item.end, other.start, other.end)) return;
      if (item.driver?.id && other.driver?.id && item.driver.id === other.driver.id) {
        conflicts.push({
          type: 'driver',
          withId: other.id,
          withSource: other.source,
          message: `Driver ${item.driver.name} is also assigned to ${other.title} (${other.customerName || 'event'})`,
        });
      }
      if (item.vehicle?.id && other.vehicle?.id && item.vehicle.id === other.vehicle.id) {
        conflicts.push({
          type: 'vehicle',
          withId: other.id,
          withSource: other.source,
          message: `Vehicle ${item.vehicle.name} is also assigned to ${other.title} (${other.customerName || 'event'})`,
        });
      }
      if (
        item.customerName &&
        other.customerName &&
        item.customerName.toLowerCase() === other.customerName.toLowerCase() &&
        item.phone &&
        other.phone &&
        item.phone === other.phone
      ) {
        conflicts.push({
          type: 'overlap',
          withId: other.id,
          withSource: other.source,
          message: `${item.customerName} already has ${other.title} on overlapping dates`,
        });
      }
    });
    return { ...item, conflicts };
  });
}

async function loadCalendarItems() {
  const [bookings, events] = await Promise.all([
    Booking.find()
      .populate('tour', 'title slug durationDays destinationName destination images prices')
      .populate('driver', 'name phone')
      .populate('vehicle', 'name plate seats')
      .populate('group', 'name groupCode')
      .sort({ travelDate: 1 }),
    CalendarEvent.find().populate('driver', 'name phone').populate('vehicle', 'name plate seats').sort({ startDate: 1 }),
  ]);

  return detectConflicts([...bookings.map(serializeBooking), ...events.map(serializeEvent)]);
}

function monthBounds(reference = new Date()) {
  const start = new Date(reference.getFullYear(), reference.getMonth(), 1);
  const end = new Date(reference.getFullYear(), reference.getMonth() + 1, 0, 23, 59, 59, 999);
  return { start, end };
}

const getCalendar = asyncHandler(async (req, res) => {
  await ensureFleet();
  const items = await loadCalendarItems();
  const [drivers, vehicles, tours, homepage, settings] = await Promise.all([
    Driver.find({ active: true }).sort({ name: 1 }),
    Vehicle.find({ active: true }).sort({ name: 1 }),
    Tour.find().select('title slug durationDays destinationName prices images').sort({ order: 1 }),
    HomepageContent.findOne(),
    WebsiteSettings.findOne(),
  ]);
  const now = new Date();
  const { start, end } = monthBounds(now);
  const today = startOfDay(now);

  const monthlyBookings = items.filter(
    (item) =>
      item.source === 'booking' &&
      item.status !== 'cancelled' &&
      new Date(item.start) >= start &&
      new Date(item.start) <= end
  ).length;
  const pendingReservations = items.filter((item) => item.source === 'booking' && item.status === 'pending').length;
  const confirmed = items.filter((item) => item.source === 'booking' && item.status === 'confirmed').length;
  const upcoming = items
    .filter((item) => item.status !== 'cancelled' && startOfDay(item.start) >= today)
    .sort((a, b) => new Date(a.start) - new Date(b.start));
  const tourPrices = (tourId) => tours.find((tour) => String(tour._id) === String(tourId))?.prices;
  const outstandingByCurrency = emptyCurrencyTotals();
  const revenueByCurrency = emptyCurrencyTotals();
  items
    .filter((item) => item.source === 'booking' && item.status !== 'cancelled')
    .forEach((item) => {
      CURRENCIES.forEach((code) => {
        outstandingByCurrency[code] += convertAmount(item.remaining, item.currency, code, tourPrices(item.tourId));
      });
    });
  items
    .filter((item) => item.source === 'booking' && item.status === 'confirmed')
    .forEach((item) => {
      CURRENCIES.forEach((code) => {
        revenueByCurrency[code] += convertAmount(item.totalPrice, item.currency, code, tourPrices(item.tourId));
      });
    });
  CURRENCIES.forEach((code) => {
    outstandingByCurrency[code] = Math.round(outstandingByCurrency[code]);
    revenueByCurrency[code] = Math.round(revenueByCurrency[code]);
  });
  const outstanding = outstandingByCurrency.EUR;
  const revenue = revenueByCurrency.EUR;

  const monthlyMap = new Map();
  for (let i = 11; i >= 0; i -= 1) {
    const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
    monthlyMap.set(key, {
      key,
      month: date.toLocaleString('en', { month: 'short' }),
      revenue: 0,
      revenueByCurrency: emptyCurrencyTotals(),
      bookings: 0,
    });
  }
  items
    .filter((item) => item.source === 'booking' && item.status !== 'cancelled')
    .forEach((item) => {
      const date = new Date(item.start);
      const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
      const row = monthlyMap.get(key);
      if (!row) return;
      row.bookings += 1;
      if (item.status === 'confirmed') {
        CURRENCIES.forEach((code) => {
          row.revenueByCurrency[code] += convertAmount(item.totalPrice, item.currency, code, tourPrices(item.tourId));
        });
        row.revenue = Math.round(row.revenueByCurrency.EUR);
      }
    });

  res.json({
    items,
    upcoming: upcoming.slice(0, 8),
    conflicts: items.filter((item) => item.conflicts.length),
    heroImage: homepage?.hero?.media?.[0] || settings?.about?.image || null,
    stats: {
      totalBookings: items.filter((item) => item.source === 'booking' && item.status !== 'cancelled').length,
      monthlyBookings,
      confirmed,
      pendingReservations,
      upcomingDepartures: upcoming.length,
      revenue,
      outstanding,
      revenueByCurrency,
      outstandingByCurrency,
      currency: settings?.defaultCurrency || 'EUR',
    },
    monthly: [...monthlyMap.values()],
    drivers,
    vehicles,
    tours,
  });
});

async function applyTourPricing(payload) {
  if (!payload.tour) return payload;
  const tour = await Tour.findById(payload.tour);
  if (!tour) {
    const error = new Error('Tour not found');
    error.status = 404;
    throw error;
  }
  const currency = payload.currency || 'EUR';
  const travelers = Number(payload.travelers || 1);
  payload.tourTitle = tourTitleOf(tour);
  payload.destinationName = destinationOf(tour, payload.destinationName);
  payload.unitPrice = tour.prices[currency];
  payload.totalPrice = payload.unitPrice * travelers;
  if (!payload.returnDate && payload.travelDate) {
    payload.returnDate = addDays(payload.travelDate, Math.max((tour.durationDays || 1) - 1, 0));
  }
  return payload;
}

const createBooking = asyncHandler(async (req, res) => {
  const payload = {};
  BOOKING_FIELDS.forEach((field) => {
    if (req.body[field] !== undefined) payload[field] = req.body[field];
  });
  if (!payload.customerName || !payload.email || !payload.phone || !payload.tour || !payload.travelDate) {
    return res.status(400).json({ message: 'Customer, tour and travel date are required' });
  }
  payload.travelers = Number(payload.travelers || 1);
  payload.deposit = Number(payload.deposit || 0);
  payload.status = payload.status || 'pending';
  await applyTourPricing(payload);
  const booking = await Booking.create(payload);
  const populated = await Booking.findById(booking._id)
    .populate('tour', 'title slug durationDays destinationName destination images prices')
    .populate('driver', 'name phone')
    .populate('vehicle', 'name plate seats');
  res.status(201).json(serializeBooking(populated));
});

const updateManagedBooking = asyncHandler(async (req, res) => {
  const booking = await Booking.findById(req.params.id);
  if (!booking) return res.status(404).json({ message: 'Booking not found' });

  BOOKING_FIELDS.forEach((field) => {
    if (req.body[field] !== undefined) booking[field] = req.body[field] === '' ? undefined : req.body[field];
  });

  if (req.body.tour || req.body.travelers || req.body.currency || req.body.travelDate) {
    const priced = await applyTourPricing({
      tour: booking.tour,
      travelers: booking.travelers,
      currency: booking.currency,
      travelDate: booking.travelDate,
      returnDate: req.body.returnDate !== undefined ? booking.returnDate : undefined,
      destinationName: booking.destinationName,
    });
    booking.tourTitle = priced.tourTitle;
    booking.destinationName = priced.destinationName;
    booking.unitPrice = priced.unitPrice;
    booking.totalPrice = priced.totalPrice;
    if (!booking.returnDate) booking.returnDate = priced.returnDate;
  }

  await booking.save();
  const populated = await Booking.findById(booking._id)
    .populate('tour', 'title slug durationDays destinationName destination images prices')
    .populate('driver', 'name phone')
    .populate('vehicle', 'name plate seats');
  res.json(serializeBooking(populated));
});

const rescheduleBooking = asyncHandler(async (req, res) => {
  const { source = 'booking', start, end } = req.body;
  if (!start) return res.status(400).json({ message: 'A new start date is required' });

  if (source === 'event') {
    const event = await CalendarEvent.findById(req.params.id);
    if (!event) return res.status(404).json({ message: 'Event not found' });
    const current = bookingRange({ startDate: event.startDate, endDate: event.endDate });
    const delta = Math.round((startOfDay(start) - current.start) / 86400000);
    event.startDate = startOfDay(start);
    event.endDate = end ? startOfDay(end) : addDays(current.end, delta);
    await event.save();
  } else {
    const booking = await Booking.findById(req.params.id).populate('tour', 'durationDays');
    if (!booking) return res.status(404).json({ message: 'Booking not found' });
    const current = bookingRange(booking);
    const delta = Math.round((startOfDay(start) - current.start) / 86400000);
    booking.travelDate = startOfDay(start);
    booking.returnDate = end ? startOfDay(end) : addDays(current.end, delta);
    await booking.save();
  }

  const items = await loadCalendarItems();
  const updated = items.find((item) => item.id === req.params.id && item.source === source);
  res.json({ item: updated, conflicts: updated?.conflicts || [] });
});

const createCalendarEvent = asyncHandler(async (req, res) => {
  if (!req.body.title || !req.body.startDate) {
    return res.status(400).json({ message: 'Title and start date are required' });
  }
  const event = await CalendarEvent.create({
    ...req.body,
    endDate: req.body.endDate || req.body.startDate,
    createdBy: req.admin._id,
  });
  const populated = await CalendarEvent.findById(event._id).populate('driver', 'name phone').populate('vehicle', 'name plate seats');
  res.status(201).json(serializeEvent(populated));
});

const updateCalendarEvent = asyncHandler(async (req, res) => {
  const event = await CalendarEvent.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true })
    .populate('driver', 'name phone')
    .populate('vehicle', 'name plate seats');
  if (!event) return res.status(404).json({ message: 'Event not found' });
  res.json(serializeEvent(event));
});

const deleteCalendarEvent = asyncHandler(async (req, res) => {
  const event = await CalendarEvent.findByIdAndDelete(req.params.id);
  if (!event) return res.status(404).json({ message: 'Event not found' });
  res.json({ message: 'Event deleted' });
});

const listDrivers = asyncHandler(async (req, res) => {
  await ensureFleet();
  res.json(await Driver.find().sort({ name: 1 }));
});

const createDriver = asyncHandler(async (req, res) => {
  if (!req.body.name) return res.status(400).json({ message: 'Driver name is required' });
  res.status(201).json(await Driver.create(req.body));
});

const updateDriver = asyncHandler(async (req, res) => {
  const driver = await Driver.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
  if (!driver) return res.status(404).json({ message: 'Driver not found' });
  res.json(driver);
});

const listVehicles = asyncHandler(async (req, res) => {
  await ensureFleet();
  res.json(await Vehicle.find().sort({ name: 1 }));
});

const createVehicle = asyncHandler(async (req, res) => {
  if (!req.body.name) return res.status(400).json({ message: 'Vehicle name is required' });
  res.status(201).json(await Vehicle.create(req.body));
});

const updateVehicle = asyncHandler(async (req, res) => {
  const vehicle = await Vehicle.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
  if (!vehicle) return res.status(404).json({ message: 'Vehicle not found' });
  res.json(vehicle);
});

module.exports = {
  getCalendar,
  createBooking,
  updateManagedBooking,
  rescheduleBooking,
  createCalendarEvent,
  updateCalendarEvent,
  deleteCalendarEvent,
  listDrivers,
  createDriver,
  updateDriver,
  listVehicles,
  createVehicle,
  updateVehicle,
};
