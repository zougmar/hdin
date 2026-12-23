const LOCALES = ['en', 'fr', 'de', 'ar'];

const localizedString = {
  en: { type: String, default: '' },
  fr: { type: String, default: '' },
  de: { type: String, default: '' },
  ar: { type: String, default: '' },
};

const localizedStringRequired = {
  en: { type: String, required: true, trim: true },
  fr: { type: String, default: '' },
  de: { type: String, default: '' },
  ar: { type: String, default: '' },
};

function pickLocale(value, locale = 'en') {
  if (!value) return '';
  if (typeof value === 'string') return value;
  return value[locale] || value.en || value.fr || value.de || value.ar || '';
}

function emptyLocalized(text = '') {
  return { en: text, fr: text, de: text, ar: text };
}

module.exports = {
  LOCALES,
  localizedString,
  localizedStringRequired,
  pickLocale,
  emptyLocalized,
};
