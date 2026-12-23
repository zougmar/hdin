const mongoose = require('mongoose');
const { localizedString } = require('../utils/localized');

const mediaSchema = new mongoose.Schema(
  {
    url: { type: String, default: '' },
    publicId: { type: String, default: '' },
    type: { type: String, enum: ['image', 'video'], default: 'image' },
    order: { type: Number, default: 0 },
  },
  { _id: true }
);

const homepageContentSchema = new mongoose.Schema(
  {
    hero: {
      title: localizedString,
      subtitle: localizedString,
      primaryButton: {
        label: localizedString,
        href: { type: String, default: '/tours' },
      },
      secondaryButton: {
        label: localizedString,
        href: { type: String, default: '/booking' },
      },
      media: [mediaSchema],
      overlayOpacity: { type: Number, default: 0.45, min: 0, max: 1 },
    },
    featuredTours: {
      enabled: { type: Boolean, default: true },
      title: localizedString,
      subtitle: localizedString,
      tourIds: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Tour' }],
    },
    destinationsSection: {
      enabled: { type: Boolean, default: true },
      title: localizedString,
      subtitle: localizedString,
    },
    experienceSection: {
      enabled: { type: Boolean, default: true },
      title: localizedString,
      subtitle: localizedString,
      items: [
        {
          title: localizedString,
          description: localizedString,
          icon: { type: String, default: 'sparkles' },
        },
      ],
    },
    testimonialsSection: {
      enabled: { type: Boolean, default: true },
      title: localizedString,
      subtitle: localizedString,
    },
    gallerySection: {
      enabled: { type: Boolean, default: true },
      title: localizedString,
      subtitle: localizedString,
    },
    banners: [
      {
        title: localizedString,
        subtitle: localizedString,
        ctaLabel: localizedString,
        ctaHref: { type: String, default: '/tours' },
        image: {
          url: { type: String, default: '' },
          publicId: { type: String, default: '' },
        },
        enabled: { type: Boolean, default: true },
        order: { type: Number, default: 0 },
      },
    ],
    ctaSection: {
      enabled: { type: Boolean, default: true },
      title: localizedString,
      subtitle: localizedString,
      buttonLabel: localizedString,
      buttonHref: { type: String, default: '/booking' },
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('HomepageContent', homepageContentSchema);
