const mongoose = require('mongoose');
const { localizedString } = require('../utils/localized');

const testimonialSchema = new mongoose.Schema(
  {
    customerName: { type: String, required: true, trim: true },
    rating: { type: Number, required: true, min: 1, max: 5 },
    photo: {
      url: { type: String, default: '' },
      publicId: { type: String, default: '' },
    },
    review: localizedString,
    location: localizedString,
    published: { type: Boolean, default: true },
    order: { type: Number, default: 0 },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Testimonial', testimonialSchema);
