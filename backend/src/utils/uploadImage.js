const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { cloudinary, configureCloudinary, isCloudinaryConfigured } = require('../config/cloudinary');
const { ALLOWED_VIDEO } = require('../middleware/upload');

const uploadsDir = path.join(__dirname, '../../uploads');

function ensureUploadsDir() {
  if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
  }
}

function bufferToDataUri(file) {
  return `data:${file.mimetype};base64,${file.buffer.toString('base64')}`;
}

async function uploadBuffer(file, folder = 'aurelia-dunes') {
  const isVideo = ALLOWED_VIDEO.includes(file.mimetype);

  if (!isCloudinaryConfigured() && process.env.VERCEL) {
    const error = new Error('Cloudinary is required for image uploads in production');
    error.status = 500;
    throw error;
  }

  if (isCloudinaryConfigured()) {
    configureCloudinary();
    const result = await cloudinary.uploader.upload(bufferToDataUri(file), {
      folder,
      resource_type: isVideo ? 'video' : 'image',
      overwrite: false,
    });

    return {
      url: result.secure_url,
      publicId: result.public_id,
      bytes: result.bytes,
      width: result.width,
      height: result.height,
      resourceType: isVideo ? 'video' : 'image',
      mimeType: file.mimetype,
      filename: file.originalname,
      folder,
    };
  }

  ensureUploadsDir();
  const ext = path.extname(file.originalname) || (isVideo ? '.mp4' : '.jpg');
  const filename = `${Date.now()}-${crypto.randomBytes(6).toString('hex')}${ext}`;
  const filepath = path.join(uploadsDir, filename);
  fs.writeFileSync(filepath, file.buffer);

  const base = process.env.PUBLIC_API_ORIGIN || `http://localhost:${process.env.PORT || 5000}`;

  return {
    url: `${base}/uploads/${filename}`,
    publicId: `local/${filename}`,
    bytes: file.size,
    resourceType: isVideo ? 'video' : 'image',
    mimeType: file.mimetype,
    filename: file.originalname,
    folder: 'local',
  };
}

async function deleteAsset(publicId, resourceType = 'image') {
  if (!publicId) return;

  if (publicId.startsWith('local/')) {
    const filename = publicId.replace('local/', '');
    const filepath = path.join(uploadsDir, filename);
    if (fs.existsSync(filepath)) fs.unlinkSync(filepath);
    return;
  }

  if (isCloudinaryConfigured()) {
    configureCloudinary();
    await cloudinary.uploader.destroy(publicId, { resource_type: resourceType });
  }
}

module.exports = { uploadBuffer, deleteAsset, uploadsDir };
