const mongoose = require('mongoose');

let cached = global._mongoose;
if (!cached) {
  cached = global._mongoose = { conn: null, promise: null };
}

async function connectDB() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error('MONGODB_URI is not defined');
  }

  if (cached.conn) return cached.conn;

  mongoose.set('strictQuery', true);

  if (!cached.promise) {
    cached.promise = mongoose.connect(uri).then((connection) => connection);
  }

  cached.conn = await cached.promise;
  if (process.env.NODE_ENV !== 'production') {
    console.log(`MongoDB connected: ${mongoose.connection.host}`);
  }
  return cached.conn;
}

module.exports = connectDB;
