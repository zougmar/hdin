const mongoose = require('mongoose');
const { localizedString } = require('../utils/localized');

const websiteSettingsSchema = new mongoose.Schema(
  {
    websiteName: localizedString,
    tagline: localizedString,
    logo: {
      url: { type: String, default: '' },
      publicId: { type: String, default: '' },
    },
    favicon: {
      url: { type: String, default: '' },
      publicId: { type: String, default: '' },
    },
    phone: { type: String, default: '' },
    whatsapp: { type: String, default: '' },
    email: { type: String, default: '' },
    address: localizedString,
    social: {
      instagram: { type: String, default: '' },
      facebook: { type: String, default: '' },
      tripadvisor: { type: String, default: '' },
      youtube: { type: String, default: '' },
      tiktok: { type: String, default: '' },
    },
    footer: {
      about: localizedString,
      copyright: localizedString,
    },
    about: {
      title: localizedString,
      subtitle: localizedString,
      story: localizedString,
      mission: localizedString,
      values: [
        {
          title: localizedString,
          description: localizedString,
        },
      ],
      image: {
        url: { type: String, default: '' },
        publicId: { type: String, default: '' },
      },
      stats: [
        {
          value: { type: String, default: '' },
          label: localizedString,
        },
      ],
    },
    contact: {
      title: localizedString,
      subtitle: localizedString,
      hours: localizedString,
    },
    seo: {
      metaTitle: localizedString,
      metaDescription: localizedString,
      ogImage: { type: String, default: '' },
      pages: {
        home: { metaTitle: localizedString, metaDescription: localizedString },
        tours: { metaTitle: localizedString, metaDescription: localizedString },
        destinations: { metaTitle: localizedString, metaDescription: localizedString },
        about: { metaTitle: localizedString, metaDescription: localizedString },
        gallery: { metaTitle: localizedString, metaDescription: localizedString },
        contact: { metaTitle: localizedString, metaDescription: localizedString },
        booking: { metaTitle: localizedString, metaDescription: localizedString },
      },
    },
    defaultCurrency: { type: String, enum: ['MAD', 'EUR', 'USD'], default: 'EUR' },
    defaultLanguage: { type: String, enum: ['en', 'fr', 'de', 'ar'], default: 'en' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('WebsiteSettings', websiteSettingsSchema);
