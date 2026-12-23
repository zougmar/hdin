const mongoose = require('mongoose');
const { localizedString, localizedStringRequired } = require('../utils/localized');

const destinationSchema = new mongoose.Schema(
  {
    name: localizedStringRequired,
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    shortDescription: localizedString,
    description: localizedString,
    region: localizedString,
    coverImage: {
      url: { type: String, default: '' },
      publicId: { type: String, default: '' },
    },
    gallery: [
      {
        url: { type: String, required: true },
        publicId: { type: String, default: '' },
        order: { type: Number, default: 0 },
      },
    ],
    highlights: [localizedString],
    featured: { type: Boolean, default: false },
    published: { type: Boolean, default: true },
    seo: {
      metaTitle: localizedString,
      metaDescription: localizedString,
      ogImage: { type: String, default: '' },
    },
    order: { type: Number, default: 0 },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Destination', destinationSchema);
