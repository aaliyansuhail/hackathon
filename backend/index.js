require('dotenv').config();
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const cookieParser = require('cookie-parser');
const dns = require('dns');
const path = require('path');
dns.setDefaultResultOrder('ipv4first');

const authRoutes = require('./routes/auth');
const reportsRoutes = require('./routes/reports');
const vitalsRoutes = require('./routes/vitals');
const aiRoutes = require('./routes/ai');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors({
  origin: 'http://localhost:5173',
  credentials: true,
  methods: ['GET','POST','OPTIONS'],
  allowedHeaders: ['Content-Type','Authorization']
}));
app.use(express.json());
app.use(cookieParser());
// Redirect /uploads/:fileName to Cloudinary when available, fallback to static file
app.get('/uploads/:fileName', async (req, res, next) => {
  try {
    const Report = require('./models/Report');
    const doc = await Report.findOne({ fileName: req.params.fileName }).select('cloudUrl');
    if (doc && doc.cloudUrl) {
      return res.redirect(doc.cloudUrl);
    }
    return next();
  } catch (e) {
    return next();
  }
});
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

app.use('/api/auth', authRoutes);
app.use('/api/reports', reportsRoutes);
app.use('/api/vitals', vitalsRoutes);
app.use('/api/ai', aiRoutes);

app.listen(PORT, () => {
  console.log(`Server listening on port ${PORT}`);
});

async function connectWithRetry() {
  try {
    await mongoose.connect(process.env.MONGO_URI, { dbName: 'auth_app' });
    console.log('MongoDB connected');
  } catch (err) {
    console.error('Mongo connect error:', err?.message || err);
    setTimeout(connectWithRetry, 5000);
  }
}

connectWithRetry();
