const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const Symptom = require('../models/Symptom');

// Log symptoms
router.post('/log', auth, async (req, res) => {
  try {
    const { date, symptoms, mood, flow, notes } = req.body;
    const existing = await Symptom.findOne({ userId: req.user._id, date: { $gte: new Date(date), $lt: new Date(new Date(date).getTime() + 86400000) } });
    if (existing) {
      Object.assign(existing, { symptoms, mood, flow, notes });
      await existing.save();
      return res.json({ symptom: existing, message: 'Symptoms updated' });
    }
    const symptom = new Symptom({ userId: req.user._id, date, symptoms, mood, flow, notes });
    await symptom.save();
    res.status(201).json({ symptom, message: 'Symptoms logged' });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// Get symptoms history
router.get('/history', auth, async (req, res) => {
  try {
    const symptoms = await Symptom.find({ userId: req.user._id }).sort({ date: -1 }).limit(30);
    res.json(symptoms);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Get pattern insights
router.get('/patterns', auth, async (req, res) => {
  try {
    const symptoms = await Symptom.find({ userId: req.user._id }).sort({ date: -1 }).limit(90);
    if (symptoms.length < 10) return res.json({ hasEnoughData: false, message: 'Keep logging for personalised insights — we need at least 10 days of data.' });

    const moodCounts = {};
    let totalCramps = 0, totalFatigue = 0, totalBloating = 0;
    symptoms.forEach(s => {
      if (s.mood) moodCounts[s.mood] = (moodCounts[s.mood] || 0) + 1;
      totalCramps += s.symptoms.cramps || 0;
      totalFatigue += s.symptoms.fatigue || 0;
      totalBloating += s.symptoms.bloating || 0;
    });

    const dominantMood = Object.entries(moodCounts).sort((a, b) => b[1] - a[1])[0];
    const avgCramps = (totalCramps / symptoms.length).toFixed(1);
    const avgFatigue = (totalFatigue / symptoms.length).toFixed(1);

    const insights = [];
    if (avgCramps > 2) insights.push({ type: 'cramps', message: `You frequently experience cramps (avg severity ${avgCramps}/5). Try magnesium-rich foods like bananas and dark chocolate during your cycle.` });
    if (avgFatigue > 2) insights.push({ type: 'fatigue', message: `Fatigue is a recurring pattern for you. Iron-rich foods like palak and rajma can help boost your energy significantly.` });
    if (dominantMood) insights.push({ type: 'mood', message: `Your most common mood is "${dominantMood[0]}". Understanding your emotional cycle helps you prepare and plan better.` });

    res.json({ hasEnoughData: true, insights, totalDaysLogged: symptoms.length });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
