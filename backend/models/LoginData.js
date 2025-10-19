const mongoose = require('mongoose');

const loginDataSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', index: true },
    email: { type: String, index: true },
    ip: { type: String },
    userAgent: { type: String },
    createdAt: { type: Date, default: Date.now }
  },
  { collection: 'login_data' }
);

module.exports = mongoose.model('LoginData', loginDataSchema);
