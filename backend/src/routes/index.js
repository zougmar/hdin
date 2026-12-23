const express = require('express');
const rateLimit = require('express-rate-limit');
const { protect, authorize } = require('../middleware/auth');
const { upload } = require('../middleware/upload');
const auth = require('../controllers/authController');
const publicController = require('../controllers/publicController');
const admin = require('../controllers/adminController');
const calendar = require('../controllers/calendarController');
const groups = require('../controllers/groupController');
const asyncHandler = require('../utils/asyncHandler');
const { sendStoredFile } = require('../utils/uploadImage');

const router = express.Router();

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'Too many login attempts. Please try again later.' },
});

const formLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 40,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'Too many requests. Please try again later.' },
});

router.get('/health', (req, res) => res.json({ ok: true }));
router.get('/files/:id', asyncHandler(sendStoredFile));

router.get('/settings', publicController.getSettings);
router.get('/homepage', publicController.getHomepage);
router.get('/tours', publicController.getTours);
router.get('/tours/:slug', publicController.getTourBySlug);
router.get('/destinations', publicController.getDestinations);
router.get('/destinations/:slug', publicController.getDestinationBySlug);
router.get('/gallery', publicController.getGallery);
router.get('/testimonials', publicController.getTestimonials);
router.post('/bookings', formLimiter, publicController.bookingValidation, publicController.createBooking);
router.post('/contact', formLimiter, publicController.contactValidation, publicController.createContact);

router.post('/auth/login', authLimiter, auth.loginValidation, auth.login);
router.post('/auth/forgot-password', authLimiter, auth.forgotPassword);
router.post('/auth/reset-password', authLimiter, auth.resetPassword);
router.get('/auth/me', protect, auth.me);
router.put('/auth/profile', protect, auth.updateProfile);
router.put('/auth/password', protect, auth.changePassword);

router.use('/admin', protect);

router.get('/admin/stats', admin.getStats);

router.get('/admin/tours', admin.listTours);
router.get('/admin/tours/:id', admin.getTour);
router.post('/admin/tours', authorize('superadmin', 'admin', 'editor'), admin.createTour);
router.put('/admin/tours/:id', authorize('superadmin', 'admin', 'editor'), admin.updateTour);
router.delete('/admin/tours/:id', authorize('superadmin', 'admin'), admin.deleteTour);

router.get('/admin/destinations', admin.listDestinations);
router.post('/admin/destinations', authorize('superadmin', 'admin', 'editor'), admin.createDestination);
router.put('/admin/destinations/:id', authorize('superadmin', 'admin', 'editor'), admin.updateDestination);
router.delete('/admin/destinations/:id', authorize('superadmin', 'admin'), admin.deleteDestination);

router.get('/admin/calendar', calendar.getCalendar);
router.post('/admin/calendar/bookings', authorize('superadmin', 'admin', 'editor'), calendar.createBooking);
router.put('/admin/calendar/bookings/:id', authorize('superadmin', 'admin', 'editor'), calendar.updateManagedBooking);
router.patch('/admin/calendar/:id/reschedule', authorize('superadmin', 'admin', 'editor'), calendar.rescheduleBooking);
router.post('/admin/calendar/events', authorize('superadmin', 'admin', 'editor'), calendar.createCalendarEvent);
router.put('/admin/calendar/events/:id', authorize('superadmin', 'admin', 'editor'), calendar.updateCalendarEvent);
router.delete('/admin/calendar/events/:id', authorize('superadmin', 'admin'), calendar.deleteCalendarEvent);
router.get('/admin/drivers', calendar.listDrivers);
router.post('/admin/drivers', authorize('superadmin', 'admin'), calendar.createDriver);
router.put('/admin/drivers/:id', authorize('superadmin', 'admin'), calendar.updateDriver);
router.get('/admin/vehicles', calendar.listVehicles);
router.post('/admin/vehicles', authorize('superadmin', 'admin'), calendar.createVehicle);
router.put('/admin/vehicles/:id', authorize('superadmin', 'admin'), calendar.updateVehicle);

router.get('/admin/groups/available', groups.listAvailableGroups);
router.get('/admin/groups', groups.listGroups);
router.post('/admin/groups', authorize('superadmin', 'admin', 'editor'), groups.createGroup);
router.get('/admin/groups/:id', groups.getGroup);
router.put('/admin/groups/:id', authorize('superadmin', 'admin', 'editor'), groups.updateGroup);
router.delete('/admin/groups/:id', authorize('superadmin', 'admin'), groups.deleteGroup);
router.post('/admin/groups/:id/assign', authorize('superadmin', 'admin', 'editor'), groups.assignBooking);
router.post('/admin/groups/:id/unassign', authorize('superadmin', 'admin', 'editor'), groups.unassignBooking);
router.post('/admin/groups/:id/move', authorize('superadmin', 'admin', 'editor'), groups.moveBooking);
router.patch('/admin/groups/:id/bookings/:bookingId', authorize('superadmin', 'admin', 'editor'), groups.updateAssignedTravelers);

router.get('/admin/bookings', admin.listBookings);
router.post('/admin/bookings', authorize('superadmin', 'admin', 'editor'), calendar.createBooking);
router.patch('/admin/bookings/:id', authorize('superadmin', 'admin', 'editor'), admin.updateBooking);
router.delete('/admin/bookings/:id', authorize('superadmin', 'admin'), admin.deleteBooking);

router.get('/admin/gallery', admin.listGallery);
router.post('/admin/gallery', authorize('superadmin', 'admin', 'editor'), admin.createGalleryItem);
router.put('/admin/gallery/reorder', authorize('superadmin', 'admin', 'editor'), admin.reorderGallery);
router.put('/admin/gallery/:id', authorize('superadmin', 'admin', 'editor'), admin.updateGalleryItem);
router.delete('/admin/gallery/:id', authorize('superadmin', 'admin'), admin.deleteGalleryItem);

router.get('/admin/testimonials', admin.listTestimonials);
router.post('/admin/testimonials', authorize('superadmin', 'admin', 'editor'), admin.createTestimonial);
router.put('/admin/testimonials/:id', authorize('superadmin', 'admin', 'editor'), admin.updateTestimonial);
router.delete('/admin/testimonials/:id', authorize('superadmin', 'admin'), admin.deleteTestimonial);

router.get('/admin/settings', admin.getSettings);
router.put('/admin/settings', authorize('superadmin', 'admin'), admin.updateSettings);

router.get('/admin/homepage', admin.getHomepage);
router.put('/admin/homepage', authorize('superadmin', 'admin', 'editor'), admin.updateHomepage);

router.get('/admin/media', admin.listMedia);
router.post('/admin/media', authorize('superadmin', 'admin', 'editor'), upload.array('files', 12), admin.uploadMedia);
router.put('/admin/media/:id', authorize('superadmin', 'admin', 'editor'), upload.single('file'), admin.replaceMedia);
router.delete('/admin/media/:id', authorize('superadmin', 'admin'), admin.deleteMedia);

router.get('/admin/messages', admin.listMessages);
router.patch('/admin/messages/:id', admin.markMessageRead);
router.delete('/admin/messages/:id', authorize('superadmin', 'admin'), admin.deleteMessage);

router.get('/admin/users', authorize('superadmin'), auth.listAdmins);
router.post('/admin/users', authorize('superadmin'), auth.createAdminValidation, auth.createAdmin);

module.exports = router;
