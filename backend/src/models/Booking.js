const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema(
  {
    customerName: { type: String, required: true, trim: true },
    firstName: { type: String, default: '', trim: true },
    lastName: { type: String, default: '', trim: true },
    email: { type: String, required: true, lowercase: true, trim: true },
    phone: { type: String, required: true, trim: true },
    whatsapp: { type: String, default: '', trim: true },
    nationality: { type: String, default: '', trim: true },
    countryOfResidence: { type: String, default: '', trim: true },
    pickupLocation: { type: String, default: '', trim: true },
    specialRequests: { type: String, default: '', maxlength: 2000 },
    group: { type: mongoose.Schema.Types.ObjectId, ref: 'TravelGroup' },
    customerPhoto: {
      url: { type: String, default: '' },
      publicId: { type: String, default: '' },
    },
    tour: { type: mongoose.Schema.Types.ObjectId, ref: 'Tour', required: true },
    tourTitle: { type: String, default: '' },
    destinationName: { type: String, default: '' },
    travelDate: { type: Date, required: true },
    returnDate: { type: Date },
    startTime: { type: String, default: '08:00' },
    eventType: {
      type: String,
      enum: ['tour', 'departure', 'arrival', 'pickup', 'private'],
      default: 'tour',
    },
    travelers: { type: Number, required: true, min: 1, max: 30 },
    currency: { type: String, enum: ['MAD', 'EUR', 'USD'], default: 'EUR' },
    unitPrice: { type: Number, required: true, min: 0 },
    totalPrice: { type: Number, required: true, min: 0 },
    deposit: { type: Number, default: 0, min: 0 },
    notes: { type: String, default: '', maxlength: 2000 },
    internalNotes: { type: String, default: '', maxlength: 2000 },
    language: { type: String, enum: ['en', 'fr', 'de', 'ar'], default: 'en' },
    driver: { type: mongoose.Schema.Types.ObjectId, ref: 'Driver' },
    vehicle: { type: mongoose.Schema.Types.ObjectId, ref: 'Vehicle' },
    hotelName: { type: String, default: '' },
    hotelCheckIn: { type: Date },
    hotelCheckOut: { type: Date },
    campName: { type: String, default: '' },
    campCheckIn: { type: Date },
    campCheckOut: { type: Date },
    status: {
      type: String,
      enum: ['pending', 'confirmed', 'cancelled'],
      default: 'pending',
    },
  },
  { timestamps: true }
);

bookingSchema.index({ status: 1, createdAt: -1 });
bookingSchema.index({ travelDate: 1, returnDate: 1 });
bookingSchema.index({ group: 1, status: 1 });

module.exports = mongoose.model('Booking', bookingSchema);
