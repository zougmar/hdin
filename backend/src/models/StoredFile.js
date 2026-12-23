const mongoose = require('mongoose');

const storedFileSchema = new mongoose.Schema(
  {
    data: { type: Buffer, required: true },
    mimeType: { type: String, required: true },
    filename: { type: String, default: '' },
    bytes: { type: Number, default: 0 },
  },
  { timestamps: true }
);

module.exports = mongoose.model('StoredFile', storedFileSchema);
