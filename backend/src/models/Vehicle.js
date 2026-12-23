const mongoose = require('mongoose');

const vehicleSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    plate: { type: String, default: '', trim: true },
    seats: { type: Number, default: 4, min: 1 },
    type: { type: String, default: '4x4', trim: true },
    active: { type: Boolean, default: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Vehicle', vehicleSchema);
