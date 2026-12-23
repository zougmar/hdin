const mongoose = require('mongoose');

const calendarEventSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    eventType: {
      type: String,
      enum: ['tour', 'departure', 'arrival', 'pickup', 'private'],
      default: 'private',
    },
    startDate: { type: Date, required: true },
    endDate: { type: Date, required: true },
    startTime: { type: String, default: '09:00' },
    customerName: { type: String, default: '', trim: true },
    email: { type: String, default: '', trim: true },
    phone: { type: String, default: '', trim: true },
    destinationName: { type: String, default: '', trim: true },
    travelers: { type: Number, default: 1, min: 1 },
    driver: { type: mongoose.Schema.Types.ObjectId, ref: 'Driver' },
    vehicle: { type: mongoose.Schema.Types.ObjectId, ref: 'Vehicle' },
    hotelName: { type: String, default: '' },
    campName: { type: String, default: '' },
    notes: { type: String, default: '', maxlength: 2000 },
    internalNotes: { type: String, default: '', maxlength: 2000 },
    status: {
      type: String,
      enum: ['pending', 'confirmed', 'cancelled'],
      default: 'confirmed',
    },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'Admin' },
  },
  { timestamps: true }
);

calendarEventSchema.index({ startDate: 1, endDate: 1, status: 1 });

module.exports = mongoose.model('CalendarEvent', calendarEventSchema);
