const mongoose = require('mongoose');

const GROUP_STATUSES = ['planning', 'open', 'full', 'confirmed', 'in_progress', 'completed', 'cancelled'];

const travelGroupSchema = new mongoose.Schema(
  {
    groupCode: { type: String, required: true, unique: true, uppercase: true, trim: true },
    name: { type: String, required: true, trim: true },
    tour: { type: mongoose.Schema.Types.ObjectId, ref: 'Tour', required: true },
    tourTitle: { type: String, default: '' },
    departureDate: { type: Date, required: true },
    returnDate: { type: Date },
    maxCapacity: { type: Number, required: true, min: 1, max: 80 },
    guide: { type: mongoose.Schema.Types.ObjectId, ref: 'Driver' },
    meetingPoint: { type: String, default: '', trim: true },
    status: { type: String, enum: GROUP_STATUSES, default: 'planning' },
    notes: { type: String, default: '', maxlength: 2000 },
  },
  { timestamps: true }
);

travelGroupSchema.index({ tour: 1, departureDate: 1, status: 1 });

module.exports = mongoose.model('TravelGroup', travelGroupSchema);
module.exports.GROUP_STATUSES = GROUP_STATUSES;
