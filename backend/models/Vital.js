const mongoose = require('mongoose');

const vitalSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', index: true, required: true },
    systolicBp: { type: Number },
    diastolicBp: { type: Number },
    bloodSugarLevel: { type: Number },
    bloodSugarCondition: { type: String, enum: ['fasting', 'after_2_hours', 'just_ate', ''] , default: '' },
    weight: { type: Number },
    height: { type: Number },
    heartRate: { type: Number },
    oxygenRate: { type: Number },
    feeling: { type: String },
    description: { type: String },
    vitalDate: { type: Date },
    vitalTime: { type: String },
    createdAt: { type: Date, default: Date.now }
  },
  { collection: 'vital data' }
);

module.exports = mongoose.model('Vital', vitalSchema);
