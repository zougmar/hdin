const mongoose = require('mongoose');
const { localizedString } = require('../utils/localized');

const gallerySchema = new mongoose.Schema(
  {
    title: localizedString,
    caption: localizedString,
    category: {
      type: String,
      enum: ['desert', 'camp', 'culture', 'landscape', 'experience', 'other'],
      default: 'desert',
    },
    url: { type: String, required: true },
    publicId: { type: String, default: '' },
    order: { type: Number, default: 0 },
    published: { type: Boolean, default: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Gallery', gallerySchema);
