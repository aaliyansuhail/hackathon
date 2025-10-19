const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const mongoose = require('mongoose');
const auth = require('../middlewares/auth');
const Report = require('../models/Report');
const { cloudinary, enabled: cloudEnabled } = require('../services/cloudinary');

const router = express.Router();

const uploadsDir = path.join(__dirname, '..', 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadsDir);
  },
  filename: (req, file, cb) => {
    const safeBase = path.basename(file.originalname).replace(/[^a-zA-Z0-9._-]/g, '_');
    const unique = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, unique + '-' + safeBase);
  }
});

function fileFilter(req, file, cb) {
  const allowed = ['application/pdf', 'image/png', 'image/jpeg', 'image/jpg', 'image/gif', 'image/webp'];
  if (allowed.includes(file.mimetype)) return cb(null, true);
  return cb(new Error('Only PDF or image files are allowed'));
}

const upload = multer({ storage, fileFilter, limits: { fileSize: 10 * 1024 * 1024 } });

router.post('/upload', auth, upload.single('file'), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ message: 'No file uploaded' });
    let cloudPublicId = null;
    let cloudUrl = null;
    if (cloudEnabled) {
      try {
        const result = await cloudinary.uploader.upload(req.file.path, {
          resource_type: 'auto',
          folder: 'reports'
        });
        cloudPublicId = result.public_id;
        cloudUrl = result.secure_url;
      } catch (e) {
        console.error('Cloudinary upload failed:', e?.message || e);
      }
    }
    const body = req.body || {};
    const meta = {};
    if (body.reportType) meta.reportType = body.reportType;
    if (body.reportDate) {
      const d = new Date(body.reportDate);
      if (!isNaN(d)) meta.reportDate = d;
    }
    if (body.medicalInstituteName) meta.medicalInstituteName = body.medicalInstituteName;
    if (body.description) meta.description = body.description;
    const doc = await Report.create({
      userId: req.userId,
      originalName: req.file.originalname,
      fileName: req.file.filename,
      filePath: `/uploads/${req.file.filename}`,
      fileType: req.file.mimetype,
      fileSize: req.file.size,
      cloudPublicId,
      cloudUrl,
      ...meta
    });
    if (cloudUrl) {
      try { await fs.promises.unlink(req.file.path); } catch {}
    }
    try {
      const replica = {
        userId: doc.userId,
        originalName: doc.originalName,
        fileName: doc.fileName,
        filePath: doc.filePath,
        fileType: doc.fileType,
        fileSize: doc.fileSize,
        reportType: doc.reportType || null,
        reportDate: doc.reportDate || null,
        medicalInstituteName: doc.medicalInstituteName || null,
        description: doc.description || null,
        cloudPublicId: doc.cloudPublicId || null,
        cloudUrl: doc.cloudUrl || null,
        createdAt: doc.createdAt
      };
      await mongoose.connection.collection('report data').insertOne(replica);
    } catch (e) {}
    return res.status(201).json({
      message: 'Report uploaded',
      report: {
        id: doc._id.toString(),
        originalName: doc.originalName,
        fileUrl: doc.filePath,
        fileType: doc.fileType,
        fileSize: doc.fileSize,
        createdAt: doc.createdAt,
        reportType: doc.reportType || null,
        reportDate: doc.reportDate || null,
        medicalInstituteName: doc.medicalInstituteName || null,
        description: doc.description || null
      }
    });
  } catch (err) {
    return res.status(500).json({ message: 'Server error' });
  }
});

router.get('/', auth, async (req, res) => {
  try {
    const items = await Report.find({ userId: req.userId }).sort({ createdAt: -1 });
    const list = items.map(r => ({
      id: r._id.toString(),
      originalName: r.originalName,
      fileUrl: r.filePath,
      fileType: r.fileType,
      fileSize: r.fileSize,
      createdAt: r.createdAt,
      reportType: r.reportType || null,
      reportDate: r.reportDate || null,
      medicalInstituteName: r.medicalInstituteName || null,
      description: r.description || null
    }));
    return res.json({ reports: list });
  } catch (err) {
    return res.status(500).json({ message: 'Server error' });
  }
});

router.delete('/:id', auth, async (req, res) => {
  try {
    const reportId = req.params.id;
    const report = await Report.findOne({ _id: reportId, userId: req.userId });
    
    if (!report) {
      return res.status(404).json({ message: 'Report not found' });
    }
    
    // Delete file from filesystem if exists
    if (report.filePath && !report.cloudUrl) {
      const fullPath = path.join(__dirname, '..', report.filePath);
      try {
        await fs.promises.unlink(fullPath);
      } catch (e) {
        console.error('Failed to delete file:', e);
      }
    }
    
    // Delete from Cloudinary if exists
    if (cloudEnabled && report.cloudPublicId) {
      try {
        await cloudinary.uploader.destroy(report.cloudPublicId);
      } catch (e) {
        console.error('Failed to delete from Cloudinary:', e);
      }
    }
    
    await Report.deleteOne({ _id: reportId, userId: req.userId });
    return res.json({ message: 'Report deleted successfully' });
  } catch (err) {
    return res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
