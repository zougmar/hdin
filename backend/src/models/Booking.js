const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema(
  {
    customerName: { type: String, required: true, trim: true },
    email: { type: String, required: true, lowercase: true, trim: true },
    phone: { type: String, required: true, trim: true },
    customerPhoto: {
      url: { type: String, default: '' },
      publicId: { type: String, default: '' },
    },
    tour: { type: mongoose.Schema.Types.ObjectId, ref: 'Tour', required: true },
    tourTitle: { type: String, default: '' },
    travelDate: { type: Date, required: true },
    travelers: { type: Number, required: true, min: 1, max: 30 },
    currency: { type: String, enum: ['MAD', 'EUR', 'USD'], default: 'EUR' },
    unitPrice: { type: Number, required: true, min: 0 },
    totalPrice: { type: Number, required: true, min: 0 },
    notes: { type: String, default: '', maxlength: 2000 },
    language: { type: String, enum: ['en', 'fr', 'de', 'ar'], default: 'en' },
    status: {
      type: String,
      enum: ['pending', 'confirmed', 'cancelled'],
      default: 'pending',
    },
  },
  { timestamps: true }
);

bookingSchema.index({ status: 1, createdAt: -1 });

module.exports = mongoose.model('Booking', bookingSchema);
