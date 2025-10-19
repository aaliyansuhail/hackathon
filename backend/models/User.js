const mongoose = require('mongoose');

const userSchema = new mongoose.Schema(
  {
    fullName: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, index: true },
    passwordHash: { type: String, required: true },
    gender: { type: String, required: true, enum: ['male', 'female', 'other'] },
    age: { type: Number, required: true, min: 13, max: 120 },
    emailVerified: { type: Boolean, default: false },
    verificationToken: { type: String },
    verificationTokenExpires: { type: Date },
    createdAt: { type: Date, default: Date.now }
  },
  { collection: 'signup_data' }
);

module.exports = mongoose.model('User', userSchema);
