const express = require('express');
const auth = require('../middlewares/auth');
const Vital = require('../models/Vital');

const router = express.Router();

router.post('/', auth, async (req, res) => {
  try {
    const b = req.body || {};
    const doc = await Vital.create({
      userId: req.userId,
      systolicBp: b.systolicBp != null ? Number(b.systolicBp) : undefined,
      diastolicBp: b.diastolicBp != null ? Number(b.diastolicBp) : undefined,
      bloodSugarLevel: b.bloodSugarLevel != null ? Number(b.bloodSugarLevel) : undefined,
      bloodSugarCondition: typeof b.bloodSugarCondition === 'string' ? b.bloodSugarCondition : '',
      weight: b.weight != null ? Number(b.weight) : undefined,
      height: b.height != null ? Number(b.height) : undefined,
      heartRate: b.heartRate != null ? Number(b.heartRate) : undefined,
      oxygenRate: b.oxygenRate != null ? Number(b.oxygenRate) : undefined,
      feeling: b.feeling || '',
      description: b.description || '',
      vitalDate: b.vitalDate ? new Date(b.vitalDate) : undefined,
      vitalTime: typeof b.vitalTime === 'string' ? b.vitalTime : undefined
    });
    return res.status(201).json({
      message: 'Vitals saved',
      vital: {
        id: doc._id.toString(),
        systolicBp: doc.systolicBp ?? null,
        diastolicBp: doc.diastolicBp ?? null,
        bloodSugarLevel: doc.bloodSugarLevel ?? null,
        bloodSugarCondition: doc.bloodSugarCondition || '',
        weight: doc.weight ?? null,
        height: doc.height ?? null,
        heartRate: doc.heartRate ?? null,
        oxygenRate: doc.oxygenRate ?? null,
        feeling: doc.feeling || '',
        description: doc.description || '',
        vitalDate: doc.vitalDate || null,
        vitalTime: doc.vitalTime || null,
        createdAt: doc.createdAt
      }
    });
  } catch (err) {
    return res.status(500).json({ message: 'Server error' });
  }
});

router.get('/', auth, async (req, res) => {
  try {
    const items = await Vital.find({ userId: req.userId }).sort({ createdAt: -1 });
    const list = items.map(v => ({
      id: v._id.toString(),
      systolicBp: v.systolicBp ?? null,
      diastolicBp: v.diastolicBp ?? null,
      bloodSugarLevel: v.bloodSugarLevel ?? null,
      bloodSugarCondition: v.bloodSugarCondition || '',
      weight: v.weight ?? null,
      height: v.height ?? null,
      heartRate: v.heartRate ?? null,
      oxygenRate: v.oxygenRate ?? null,
      feeling: v.feeling || '',
      description: v.description || '',
      vitalDate: v.vitalDate || null,
      vitalTime: v.vitalTime || null,
      createdAt: v.createdAt
    }));
    return res.json({ vitals: list });
  } catch (err) {
    return res.status(500).json({ message: 'Server error' });
  }
});

router.delete('/:id', auth, async (req, res) => {
  try {
    const vitalId = req.params.id;
    const vital = await Vital.findOne({ _id: vitalId, userId: req.userId });
    
    if (!vital) {
      return res.status(404).json({ message: 'Vital not found' });
    }
    
    await Vital.deleteOne({ _id: vitalId, userId: req.userId });
    return res.json({ message: 'Vital deleted successfully' });
  } catch (err) {
    return res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
