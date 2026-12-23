const Tour = require('../models/Tour');
const Destination = require('../models/Destination');
const Gallery = require('../models/Gallery');
const Testimonial = require('../models/Testimonial');
const WebsiteSettings = require('../models/WebsiteSettings');
const HomepageContent = require('../models/HomepageContent');
const Booking = require('../models/Booking');
const ContactMessage = require('../models/ContactMessage');
const asyncHandler = require('../utils/asyncHandler');
const { pickLocale } = require('../utils/localized');
const { body, validationResult } = require('express-validator');

async function getSettingsDoc() {
  let settings = await WebsiteSettings.findOne();
  if (!settings) settings = await WebsiteSettings.create({});
  return settings;
}

async function getHomepageDoc() {
  let homepage = await HomepageContent.findOne();
  if (!homepage) homepage = await HomepageContent.create({});
  return homepage;
}

const getSettings = asyncHandler(async (req, res) => {
  const settings = await getSettingsDoc();
  res.json(settings);
});

const getHomepage = asyncHandler(async (req, res) => {
  const homepage = await getHomepageDoc();
  const populated = await HomepageContent.findById(homepage._id).populate({
    path: 'featuredTours.tourIds',
    match: { published: true },
  });

  const featuredFromFlag = await Tour.find({ published: true, featured: true })
    .populate('destination')
    .sort({ order: 1, createdAt: -1 })
    .limit(6);

  const selected = (populated.featuredTours?.tourIds || []).filter(Boolean);
  const featuredTours = selected.length ? selected : featuredFromFlag;

  res.json({
    ...populated.toObject(),
    featuredToursResolved: featuredTours,
  });
});

const getTours = asyncHandler(async (req, res) => {
  const filter = { published: true };
  if (req.query.featured === 'true') filter.featured = true;
  if (req.query.destination) filter.destination = req.query.destination;

  const tours = await Tour.find(filter).populate('destination').sort({ order: 1, createdAt: -1 });
  res.json(tours);
});

const getTourBySlug = asyncHandler(async (req, res) => {
  const tour = await Tour.findOne({ slug: req.params.slug, published: true }).populate('destination');
  if (!tour) return res.status(404).json({ message: 'Tour not found' });
  res.json(tour);
});

const getDestinations = asyncHandler(async (req, res) => {
  const destinations = await Destination.find({ published: true }).sort({ order: 1, createdAt: -1 });
  res.json(destinations);
});

const getDestinationBySlug = asyncHandler(async (req, res) => {
  const destination = await Destination.findOne({ slug: req.params.slug, published: true });
  if (!destination) return res.status(404).json({ message: 'Destination not found' });
  const tours = await Tour.find({ published: true, destination: destination._id }).sort({ order: 1 });
  res.json({ destination, tours });
});

const getGallery = asyncHandler(async (req, res) => {
  const filter = { published: true };
  if (req.query.category) filter.category = req.query.category;
  const items = await Gallery.find(filter).sort({ order: 1, createdAt: -1 });
  res.json(items);
});

const getTestimonials = asyncHandler(async (req, res) => {
  const items = await Testimonial.find({ published: true }).sort({ order: 1, createdAt: -1 });
  res.json(items);
});

const bookingValidation = [
  body('customerName').trim().notEmpty().isLength({ max: 120 }),
  body('email').isEmail().normalizeEmail(),
  body('phone').trim().notEmpty().isLength({ max: 40 }),
  body('tourId').isMongoId(),
  body('travelDate').isISO8601(),
  body('travelers').isInt({ min: 1, max: 30 }),
  body('currency').optional().isIn(['MAD', 'EUR', 'USD']),
  body('notes').optional().isLength({ max: 2000 }),
];

const createBooking = asyncHandler(async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ message: 'Validation failed', errors: errors.array() });
  }

  const tour = await Tour.findOne({ _id: req.body.tourId, published: true });
  if (!tour) return res.status(404).json({ message: 'Tour not found' });

  const currency = req.body.currency || 'EUR';
  const travelers = Number(req.body.travelers);
  const unitPrice = tour.prices[currency];
  const locale = req.body.language || 'en';

  const travelDate = new Date(req.body.travelDate);
  const returnDate = new Date(travelDate);
  returnDate.setDate(returnDate.getDate() + Math.max((tour.durationDays || 1) - 1, 0));

  const booking = await Booking.create({
    customerName: req.body.customerName,
    email: req.body.email,
    phone: req.body.phone,
    tour: tour._id,
    tourTitle: pickLocale(tour.title, locale),
    destinationName: pickLocale(tour.destinationName, locale),
    travelDate,
    returnDate,
    travelers,
    currency,
    unitPrice,
    totalPrice: unitPrice * travelers,
    notes: req.body.notes || '',
    language: locale,
    status: 'pending',
  });

  res.status(201).json({
    message: 'Booking request received',
    booking: {
      id: booking._id,
      reference: `GDT-${String(booking._id).slice(-6).toUpperCase()}`,
      status: booking.status,
      customerName: booking.customerName,
      email: booking.email,
      phone: booking.phone,
      tourTitle: booking.tourTitle,
      travelDate: booking.travelDate,
      travelers: booking.travelers,
      totalPrice: booking.totalPrice,
      currency: booking.currency,
    },
  });
});

const contactValidation = [
  body('name').trim().notEmpty().isLength({ max: 120 }),
  body('email').isEmail().normalizeEmail(),
  body('phone').optional().isLength({ max: 40 }),
  body('subject').optional().isLength({ max: 160 }),
  body('message').trim().notEmpty().isLength({ max: 4000 }),
];

const createContact = asyncHandler(async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ message: 'Validation failed', errors: errors.array() });
  }

  await ContactMessage.create({
    name: req.body.name,
    email: req.body.email,
    phone: req.body.phone || '',
    subject: req.body.subject || '',
    message: req.body.message,
    language: req.body.language || 'en',
  });

  res.status(201).json({ message: 'Message sent successfully' });
});

module.exports = {
  getSettings,
  getHomepage,
  getTours,
  getTourBySlug,
  getDestinations,
  getDestinationBySlug,
  getGallery,
  getTestimonials,
  createBooking,
  bookingValidation,
  createContact,
  contactValidation,
  getSettingsDoc,
  getHomepageDoc,
};
