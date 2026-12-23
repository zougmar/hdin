const mongoose = require('mongoose');
const { localizedString, localizedStringRequired } = require('../utils/localized');

const itineraryDaySchema = new mongoose.Schema(
  {
    day: { type: Number, required: true },
    title: localizedString,
    description: localizedString,
  },
  { _id: false }
);

const imageSchema = new mongoose.Schema(
  {
    url: { type: String, required: true },
    publicId: { type: String, default: '' },
    alt: localizedString,
    isCover: { type: Boolean, default: false },
    order: { type: Number, default: 0 },
  },
  { _id: true }
);

const tourSchema = new mongoose.Schema(
  {
    title: localizedStringRequired,
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    shortDescription: localizedString,
    description: localizedString,
    prices: {
      MAD: { type: Number, required: true, min: 0 },
      EUR: { type: Number, required: true, min: 0 },
      USD: { type: Number, required: true, min: 0 },
    },
    duration: localizedString,
    durationDays: { type: Number, default: 1, min: 1 },
    departureCity: localizedString,
    destination: { type: mongoose.Schema.Types.ObjectId, ref: 'Destination' },
    destinationName: localizedString,
    itinerary: [itineraryDaySchema],
    included: [localizedString],
    excluded: [localizedString],
    availableDates: [{ type: Date }],
    images: [imageSchema],
    featured: { type: Boolean, default: false },
    published: { type: Boolean, default: false },
    seo: {
      metaTitle: localizedString,
      metaDescription: localizedString,
      ogImage: { type: String, default: '' },
    },
    order: { type: Number, default: 0 },
  },
  { timestamps: true }
);

tourSchema.index({ published: 1, featured: 1 });

module.exports = mongoose.model('Tour', tourSchema);
