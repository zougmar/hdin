const Tour = require('../models/Tour');
const Destination = require('../models/Destination');
const Booking = require('../models/Booking');
const Gallery = require('../models/Gallery');
const Testimonial = require('../models/Testimonial');
const WebsiteSettings = require('../models/WebsiteSettings');
const HomepageContent = require('../models/HomepageContent');
const ContactMessage = require('../models/ContactMessage');
const Media = require('../models/Media');
const asyncHandler = require('../utils/asyncHandler');
const { uniqueSlug } = require('../utils/slug');
const { uploadBuffer, deleteAsset } = require('../utils/uploadImage');
const { getSettingsDoc, getHomepageDoc } = require('./publicController');

const getStats = asyncHandler(async (req, res) => {
  const [totalTours, totalBookings, pendingBookings, confirmedBookings, revenueAgg, unreadMessages] =
    await Promise.all([
      Tour.countDocuments(),
      Booking.countDocuments(),
      Booking.countDocuments({ status: 'pending' }),
      Booking.countDocuments({ status: 'confirmed' }),
      Booking.aggregate([
        { $match: { status: 'confirmed' } },
        { $group: { _id: '$currency', total: { $sum: '$totalPrice' } } },
      ]),
      ContactMessage.countDocuments({ read: false }),
    ]);

  const revenue = { MAD: 0, EUR: 0, USD: 0 };
  revenueAgg.forEach((row) => {
    revenue[row._id] = row.total;
  });

  const recentBookings = await Booking.find()
    .populate('tour', 'title slug')
    .sort({ createdAt: -1 })
    .limit(8);

  res.json({
    totalTours,
    totalBookings,
    pendingBookings,
    confirmedBookings,
    revenue,
    unreadMessages,
    recentBookings,
  });
});

const listTours = asyncHandler(async (req, res) => {
  const tours = await Tour.find().populate('destination').sort({ order: 1, createdAt: -1 });
  res.json(tours);
});

const getTour = asyncHandler(async (req, res) => {
  const tour = await Tour.findById(req.params.id).populate('destination');
  if (!tour) return res.status(404).json({ message: 'Tour not found' });
  res.json(tour);
});

function normalizeTourPayload(body) {
  const payload = { ...body };
  if (payload.availableDates && Array.isArray(payload.availableDates)) {
    payload.availableDates = payload.availableDates.filter(Boolean).map((d) => new Date(d));
  }
  if (payload.images && Array.isArray(payload.images)) {
    payload.images = payload.images.map((img, index) => ({
      ...img,
      order: img.order ?? index,
      isCover: Boolean(img.isCover),
    }));
    if (payload.images.length && !payload.images.some((img) => img.isCover)) {
      payload.images[0].isCover = true;
    }
  }
  return payload;
}

const createTour = asyncHandler(async (req, res) => {
  const payload = normalizeTourPayload(req.body);
  if (!payload.title?.en) {
    return res.status(400).json({ message: 'English tour title is required' });
  }
  payload.slug = await uniqueSlug(Tour, payload.slug || payload.title.en);
  const tour = await Tour.create(payload);
  res.status(201).json(tour);
});

const updateTour = asyncHandler(async (req, res) => {
  const payload = normalizeTourPayload(req.body);
  if (payload.slug || payload.title?.en) {
    payload.slug = await uniqueSlug(Tour, payload.slug || payload.title.en, req.params.id);
  }
  const tour = await Tour.findByIdAndUpdate(req.params.id, payload, {
    new: true,
    runValidators: true,
  });
  if (!tour) return res.status(404).json({ message: 'Tour not found' });
  res.json(tour);
});

const deleteTour = asyncHandler(async (req, res) => {
  const tour = await Tour.findByIdAndDelete(req.params.id);
  if (!tour) return res.status(404).json({ message: 'Tour not found' });
  res.json({ message: 'Tour deleted' });
});

const listDestinations = asyncHandler(async (req, res) => {
  const destinations = await Destination.find().sort({ order: 1, createdAt: -1 });
  res.json(destinations);
});

const createDestination = asyncHandler(async (req, res) => {
  if (!req.body.name?.en) {
    return res.status(400).json({ message: 'English destination name is required' });
  }
  const payload = { ...req.body };
  payload.slug = await uniqueSlug(Destination, payload.slug || payload.name.en);
  const destination = await Destination.create(payload);
  res.status(201).json(destination);
});

const updateDestination = asyncHandler(async (req, res) => {
  const payload = { ...req.body };
  if (payload.slug || payload.name?.en) {
    payload.slug = await uniqueSlug(Destination, payload.slug || payload.name.en, req.params.id);
  }
  const destination = await Destination.findByIdAndUpdate(req.params.id, payload, {
    new: true,
    runValidators: true,
  });
  if (!destination) return res.status(404).json({ message: 'Destination not found' });
  res.json(destination);
});

const deleteDestination = asyncHandler(async (req, res) => {
  const destination = await Destination.findByIdAndDelete(req.params.id);
  if (!destination) return res.status(404).json({ message: 'Destination not found' });
  res.json({ message: 'Destination deleted' });
});

const listBookings = asyncHandler(async (req, res) => {
  const filter = {};
  if (req.query.status) filter.status = req.query.status;
  const bookings = await Booking.find(filter).populate('tour', 'title slug prices').sort({ createdAt: -1 });
  res.json(bookings);
});

const updateBooking = asyncHandler(async (req, res) => {
  const allowed = ['pending', 'confirmed', 'cancelled'];
  if (req.body.status && !allowed.includes(req.body.status)) {
    return res.status(400).json({ message: 'Invalid booking status' });
  }
  const booking = await Booking.findByIdAndUpdate(
    req.params.id,
    { status: req.body.status },
    { new: true }
  ).populate('tour', 'title slug');
  if (!booking) return res.status(404).json({ message: 'Booking not found' });
  res.json(booking);
});

const deleteBooking = asyncHandler(async (req, res) => {
  const booking = await Booking.findByIdAndDelete(req.params.id);
  if (!booking) return res.status(404).json({ message: 'Booking not found' });
  res.json({ message: 'Booking deleted' });
});

const listGallery = asyncHandler(async (req, res) => {
  const items = await Gallery.find().sort({ order: 1, createdAt: -1 });
  res.json(items);
});

const createGalleryItem = asyncHandler(async (req, res) => {
  if (!req.body.url) return res.status(400).json({ message: 'Image URL is required' });
  const item = await Gallery.create(req.body);
  res.status(201).json(item);
});

const updateGalleryItem = asyncHandler(async (req, res) => {
  const item = await Gallery.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
  if (!item) return res.status(404).json({ message: 'Gallery item not found' });
  res.json(item);
});

const deleteGalleryItem = asyncHandler(async (req, res) => {
  const item = await Gallery.findByIdAndDelete(req.params.id);
  if (!item) return res.status(404).json({ message: 'Gallery item not found' });
  if (item.publicId) await deleteAsset(item.publicId);
  res.json({ message: 'Gallery item deleted' });
});

const reorderGallery = asyncHandler(async (req, res) => {
  const { items } = req.body;
  if (!Array.isArray(items)) return res.status(400).json({ message: 'Items array is required' });
  await Promise.all(items.map((item, index) => Gallery.findByIdAndUpdate(item.id, { order: item.order ?? index })));
  const gallery = await Gallery.find().sort({ order: 1 });
  res.json(gallery);
});

const listTestimonials = asyncHandler(async (req, res) => {
  const items = await Testimonial.find().sort({ order: 1, createdAt: -1 });
  res.json(items);
});

const createTestimonial = asyncHandler(async (req, res) => {
  if (!req.body.customerName) return res.status(400).json({ message: 'Customer name is required' });
  const item = await Testimonial.create(req.body);
  res.status(201).json(item);
});

const updateTestimonial = asyncHandler(async (req, res) => {
  const item = await Testimonial.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });
  if (!item) return res.status(404).json({ message: 'Testimonial not found' });
  res.json(item);
});

const deleteTestimonial = asyncHandler(async (req, res) => {
  const item = await Testimonial.findByIdAndDelete(req.params.id);
  if (!item) return res.status(404).json({ message: 'Testimonial not found' });
  res.json({ message: 'Testimonial deleted' });
});

const getSettings = asyncHandler(async (req, res) => {
  res.json(await getSettingsDoc());
});

const updateSettings = asyncHandler(async (req, res) => {
  const settings = await getSettingsDoc();
  const payload = { ...req.body };
  delete payload._id;
  delete payload.__v;
  delete payload.createdAt;
  delete payload.updatedAt;
  settings.set(payload);
  await settings.save();
  res.json(settings);
});

const getHomepage = asyncHandler(async (req, res) => {
  const homepage = await getHomepageDoc();
  res.json(homepage);
});

const updateHomepage = asyncHandler(async (req, res) => {
  const homepage = await getHomepageDoc();
  const payload = { ...req.body };
  delete payload._id;
  delete payload.__v;
  delete payload.createdAt;
  delete payload.updatedAt;
  delete payload.featuredToursResolved;
  homepage.set(payload);
  await homepage.save();
  res.json(homepage);
});

const listMedia = asyncHandler(async (req, res) => {
  const media = await Media.find().sort({ createdAt: -1 });
  res.json(media);
});

const uploadMedia = asyncHandler(async (req, res) => {
  const files = req.files?.length ? req.files : req.file ? [req.file] : [];
  if (!files.length) return res.status(400).json({ message: 'No files uploaded' });

  const folder = req.body.folder || 'aurelia-dunes';
  const uploaded = [];

  for (const file of files) {
    const asset = await uploadBuffer(file, folder);
    const media = await Media.create({
      ...asset,
      uploadedBy: req.admin._id,
    });
    uploaded.push(media);
  }

  res.status(201).json(uploaded);
});

const replaceMedia = asyncHandler(async (req, res) => {
  const media = await Media.findById(req.params.id);
  if (!media) return res.status(404).json({ message: 'Media not found' });
  if (!req.file) return res.status(400).json({ message: 'Replacement file is required' });

  await deleteAsset(media.publicId, media.resourceType);
  const asset = await uploadBuffer(req.file, media.folder || 'aurelia-dunes');
  Object.assign(media, asset);
  await media.save();
  res.json(media);
});

const deleteMedia = asyncHandler(async (req, res) => {
  const media = await Media.findByIdAndDelete(req.params.id);
  if (!media) return res.status(404).json({ message: 'Media not found' });
  await deleteAsset(media.publicId, media.resourceType);
  res.json({ message: 'Media deleted' });
});

const listMessages = asyncHandler(async (req, res) => {
  const messages = await ContactMessage.find().sort({ createdAt: -1 });
  res.json(messages);
});

const markMessageRead = asyncHandler(async (req, res) => {
  const message = await ContactMessage.findByIdAndUpdate(req.params.id, { read: true }, { new: true });
  if (!message) return res.status(404).json({ message: 'Message not found' });
  res.json(message);
});

const deleteMessage = asyncHandler(async (req, res) => {
  const message = await ContactMessage.findByIdAndDelete(req.params.id);
  if (!message) return res.status(404).json({ message: 'Message not found' });
  res.json({ message: 'Message deleted' });
});

module.exports = {
  getStats,
  listTours,
  getTour,
  createTour,
  updateTour,
  deleteTour,
  listDestinations,
  createDestination,
  updateDestination,
  deleteDestination,
  listBookings,
  updateBooking,
  deleteBooking,
  listGallery,
  createGalleryItem,
  updateGalleryItem,
  deleteGalleryItem,
  reorderGallery,
  listTestimonials,
  createTestimonial,
  updateTestimonial,
  deleteTestimonial,
  getSettings,
  updateSettings,
  getHomepage,
  updateHomepage,
  listMedia,
  uploadMedia,
  replaceMedia,
  deleteMedia,
  listMessages,
  markMessageRead,
  deleteMessage,
};
