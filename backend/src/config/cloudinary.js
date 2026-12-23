const cloudinary = require('cloudinary').v2;

function isCloudinaryConfigured() {
  return [process.env.CLOUDINARY_CLOUD_NAME, process.env.CLOUDINARY_API_KEY, process.env.CLOUDINARY_API_SECRET].every(
    (value) => {
      const text = String(value || '').trim();
      return Boolean(text) && !/^your_/i.test(text);
    }
  );
}

function configureCloudinary() {
  if (!isCloudinaryConfigured()) {
    return false;
  }

  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
    secure: true,
  });

  return true;
}

module.exports = { cloudinary, configureCloudinary, isCloudinaryConfigured };
