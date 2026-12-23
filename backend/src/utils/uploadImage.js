const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { cloudinary, configureCloudinary, isCloudinaryConfigured } = require('../config/cloudinary');
const { ALLOWED_VIDEO } = require('../middleware/upload');
const StoredFile = require('../models/StoredFile');

const uploadsDir = path.join(__dirname, '../../uploads');
const MAX_DATABASE_FILE_BYTES = 12 * 1024 * 1024;

function ensureUploadsDir() {
  if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
  }
}

function bufferToDataUri(file) {
  return `data:${file.mimetype};base64,${file.buffer.toString('base64')}`;
}

function trimSlash(value) {
  return String(value || '').replace(/\/$/, '');
}

function publicOrigin(req) {
  if (process.env.PUBLIC_API_ORIGIN) {
    return trimSlash(process.env.PUBLIC_API_ORIGIN);
  }

  if (req) {
    const proto = String(req.headers['x-forwarded-proto'] || req.protocol || 'http')
      .split(',')[0]
      .trim();
    const host = String(req.headers['x-forwarded-host'] || req.headers.host || '')
      .split(',')[0]
      .trim();
    if (host) return `${proto}://${host}`;
  }

  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) {
    return `https://${trimSlash(process.env.VERCEL_PROJECT_PRODUCTION_URL)}`;
  }

  if (process.env.VERCEL_URL) {
    return `https://${trimSlash(process.env.VERCEL_URL)}`;
  }

  return `http://localhost:${process.env.PORT || 5000}`;
}

function fileExtension(file, isVideo) {
  return path.extname(file.originalname) || (isVideo ? '.mp4' : '.jpg');
}

async function saveToDatabase(file, folder, req, isVideo) {
  if (file.size > MAX_DATABASE_FILE_BYTES) {
    const error = new Error('This file is too large to store. Use a photo under 12 MB.');
    error.status = 400;
    throw error;
  }

  const stored = await StoredFile.create({
    data: file.buffer,
    mimeType: file.mimetype,
    filename: file.originalname,
    bytes: file.size,
  });

  return {
    url: `${publicOrigin(req)}/api/files/${stored._id}`,
    publicId: `db/${stored._id}`,
    bytes: file.size,
    resourceType: isVideo ? 'video' : 'image',
    mimeType: file.mimetype,
    filename: file.originalname,
    folder: folder || 'database',
  };
}

async function uploadBuffer(file, folder = 'aurelia-dunes', req) {
  const isVideo = ALLOWED_VIDEO.includes(file.mimetype);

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

  if (process.env.VERCEL) {
    return saveToDatabase(file, folder, req, isVideo);
  }

  ensureUploadsDir();
  const filename = `${Date.now()}-${crypto.randomBytes(6).toString('hex')}${fileExtension(file, isVideo)}`;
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

  if (publicId.startsWith('db/')) {
    const id = publicId.replace('db/', '');
    await StoredFile.findByIdAndDelete(id);
    return;
  }

  if (isCloudinaryConfigured()) {
    configureCloudinary();
    await cloudinary.uploader.destroy(publicId, { resource_type: resourceType });
  }
}

async function sendStoredFile(req, res) {
  const stored = await StoredFile.findById(req.params.id);
  if (!stored) {
    return res.status(404).json({ message: 'File not found' });
  }

  const payload = Buffer.isBuffer(stored.data)
    ? stored.data
    : Buffer.from(stored.data.buffer || stored.data);
  res.set('Content-Type', stored.mimeType || 'application/octet-stream');
  res.set('Content-Length', String(payload.length));
  res.set('Cache-Control', 'public, max-age=31536000, immutable');
  res.set('Cross-Origin-Resource-Policy', 'cross-origin');
  return res.send(payload);
}

module.exports = { uploadBuffer, deleteAsset, sendStoredFile, uploadsDir };
