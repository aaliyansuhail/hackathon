const mongoose = require('mongoose');

const reportSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', index: true, required: true },
    originalName: { type: String, required: true },
    fileName: { type: String, required: true },
    filePath: { type: String, required: true },
    fileType: { type: String, required: true },
    fileSize: { type: Number, required: true },
    reportType: { type: String },
    reportDate: { type: Date },
    medicalInstituteName: { type: String },
    description: { type: String },
    cloudPublicId: { type: String },
    cloudUrl: { type: String },
    createdAt: { type: Date, default: Date.now }
  },
  { collection: 'reports_data' }
);

module.exports = mongoose.model('Report', reportSchema);
