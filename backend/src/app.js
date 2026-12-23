require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const connectDB = require('./config/db');
const { configureCloudinary } = require('./config/cloudinary');
const routes = require('./routes');
const { notFound, errorHandler } = require('./middleware/errorHandler');
const { uploadsDir } = require('./utils/uploadImage');

const app = express();

function allowedOrigins() {
  return (process.env.CLIENT_URL || 'http://localhost:3000')
    .split(',')
    .map((value) => value.trim())
    .filter(Boolean);
}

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
    origin(origin, callback) {
      const allowed = allowedOrigins();
      if (!origin || allowed.includes(origin) || allowed.includes('*')) {
        return callback(null, true);
      }
      if (process.env.VERCEL && /\.vercel\.app$/.test(origin)) {
        return callback(null, true);
      }
      return callback(new Error('Not allowed by CORS'));
    },
    credentials: true,
  })
);
app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(morgan(process.env.NODE_ENV === 'production' ? 'combined' : 'dev'));
app.use('/uploads', express.static(uploadsDir));

app.use(async (req, res, next) => {
  try {
    if (!process.env.JWT_SECRET) {
      throw new Error('JWT_SECRET is required');
    }
    await connectDB();
    configureCloudinary();
    next();
  } catch (error) {
    next(error);
  }
});

app.get('/', (req, res) => {
  res.json({ ok: true, service: 'Golden Desert Travels API' });
});
app.use('/api', routes);
app.use(notFound);
app.use(errorHandler);

module.exports = app;
