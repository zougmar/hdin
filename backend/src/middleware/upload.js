const multer = require('multer');

const ALLOWED_IMAGE = ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/svg+xml', 'image/x-icon', 'image/vnd.microsoft.icon'];
const ALLOWED_VIDEO = ['video/mp4', 'video/webm', 'video/quicktime'];

const storage = multer.memoryStorage();

function fileFilter(req, file, cb) {
  const allowed = [...ALLOWED_IMAGE, ...ALLOWED_VIDEO];
  if (!allowed.includes(file.mimetype)) {
    return cb(new Error('Unsupported file type. Use JPG, PNG, WEBP, GIF, SVG, ICO, MP4 or WEBM.'));
  }
  cb(null, true);
}

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 25 * 1024 * 1024,
    files: 12,
  },
});

module.exports = { upload, ALLOWED_IMAGE, ALLOWED_VIDEO };
