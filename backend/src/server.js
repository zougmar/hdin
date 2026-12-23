require('dotenv').config();
const path = require('path');
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const connectDB = require('./config/db');
const { configureCloudinary, isCloudinaryConfigured } = require('./config/cloudinary');
const routes = require('./routes');
const { notFound, errorHandler } = require('./middleware/errorHandler');
const { uploadsDir } = require('./utils/uploadImage');

const app = express();
const PORT = process.env.PORT || 5000;

app.set('trust proxy', 1);
app.set('etag', false);
app.use('/api', (req, res, next) => {
  res.set('Cache-Control', 'no-store');
  next();
});
app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
  })
);
app.use(
  cors({
    origin: process.env.CLIENT_URL || 'http://localhost:3000',
    credentials: true,
  })
);
app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(morgan(process.env.NODE_ENV === 'production' ? 'combined' : 'dev'));
app.use('/uploads', express.static(uploadsDir));
app.use('/api', routes);
app.use(notFound);
app.use(errorHandler);

async function start() {
  if (!process.env.JWT_SECRET) {
    throw new Error('JWT_SECRET is required');
  }

  await connectDB();
  configureCloudinary();
  console.log(
    isCloudinaryConfigured()
      ? 'Cloudinary uploads enabled'
      : 'Cloudinary not configured — using local upload fallback'
  );

  app.listen(PORT, () => {
    console.log(`API running on http://localhost:${PORT}`);
  });
}

start().catch((error) => {
  console.error('Failed to start server', error);
  process.exit(1);
});
