const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const Cycle = require('../models/Cycle');
const User = require('../models/User');

// Log period start
router.post('/log', auth, async (req, res) => {
  try {
    const { startDate, endDate, notes, averageCycleLength, averagePeriodLength } = req.body;
    const cycle = new Cycle({ userId: req.user._id, startDate, endDate, notes });

    // Calculate if delayed
    const user = req.user;
    if (user.cycle.lastPeriodStart) {
      const expectedDate = new Date(user.cycle.lastPeriodStart);
      expectedDate.setDate(expectedDate.getDate() + (user.cycle.averageCycleLength || 28));
      const actualStart = new Date(startDate);
      const diffDays = Math.floor((actualStart - expectedDate) / (1000 * 60 * 60 * 24));
      if (diffDays > 3) {
        cycle.isDelayed = true;
        cycle.delayDays = diffDays;
      }
    }

    await cycle.save();

    // Update user cycle info
    const updateObj = {
      'cycle.lastPeriodStart': startDate,
      'cycle.lastPeriodEnd': endDate
    };
    if (averageCycleLength !== undefined) {
      updateObj['cycle.averageCycleLength'] = averageCycleLength;
    }
    if (averagePeriodLength !== undefined) {
      updateObj['cycle.averagePeriodLength'] = averagePeriodLength;
    }

    const updatedUser = await User.findByIdAndUpdate(req.user._id, updateObj, { new: true });

    res.status(201).json({ cycle, user: updatedUser, message: 'Period logged successfully' });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// Get cycle history
router.get('/history', auth, async (req, res) => {
  try {
    const cycles = await Cycle.find({ userId: req.user._id }).sort({ startDate: -1 }).limit(6);
    res.json(cycles);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Get current cycle phase
router.get('/phase', auth, async (req, res) => {
  try {
    const user = req.user;
    if (!user.cycle.lastPeriodStart) {
      return res.json({ phase: 'unknown', day: 0, nextPeriod: null, isDelayed: false });
    }

    const lastStart = new Date(user.cycle.lastPeriodStart);
    const today = new Date();
    const dayOfCycle = Math.floor((today - lastStart) / (1000 * 60 * 60 * 24)) + 1;
    const avgLength = user.cycle.averageCycleLength || 28;

    let phase = '';
    let phaseDay = 0;
    if (dayOfCycle <= 5) { phase = 'menstrual'; phaseDay = dayOfCycle; }
    else if (dayOfCycle <= 13) { phase = 'follicular'; phaseDay = dayOfCycle - 5; }
    else if (dayOfCycle <= 16) { phase = 'ovulation'; phaseDay = dayOfCycle - 13; }
    else { phase = 'luteal'; phaseDay = dayOfCycle - 16; }

    const nextPeriod = new Date(lastStart);
    nextPeriod.setDate(nextPeriod.getDate() + avgLength);

    const daysUntilNext = Math.floor((nextPeriod - today) / (1000 * 60 * 60 * 24));
    const isDelayed = daysUntilNext < -3;

    res.json({ phase, day: dayOfCycle, phaseDay, nextPeriod, daysUntilNext, isDelayed, cycleLength: avgLength });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Predict next 3 periods
router.get('/predict', auth, async (req, res) => {
  try {
    const user = req.user;
    if (!user.cycle.lastPeriodStart) return res.json([]);
    const predictions = [];
    const baseDate = new Date(user.cycle.lastPeriodStart);
    const avgLength = user.cycle.averageCycleLength || 28;
    for (let i = 1; i <= 3; i++) {
      const predicted = new Date(baseDate);
      predicted.setDate(predicted.getDate() + (avgLength * i));
      predictions.push({ cycle: i, date: predicted, estimatedEnd: new Date(predicted.getTime() + (5 * 24 * 60 * 60 * 1000)) });
    }
    res.json(predictions);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
