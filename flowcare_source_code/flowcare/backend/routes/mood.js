const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const Mood = require('../models/Mood');
const User = require('../models/User');

const wellnessTips = {
  happy: ['Keep this energy going! Try a gratitude journal today 📓', 'Your positive mood is powerful — share it with someone you love 💕', 'This is a great day to set a new health goal 🎯'],
  energetic: ['Channel this energy into a workout or creative project 💪', 'Great day for something new — try a new healthy recipe 🍲', 'Your energy is a gift — use it intentionally today ⚡'],
  neutral: ['A calm day is a good day. Try 5 minutes of mindful breathing 🌬️', 'Neutral is okay — listen to what your body needs today 🤍', 'Try a gentle walk in nature to uplift your mood 🌿'],
  tired: ['Rest is productive. Give yourself permission to slow down today 😴', 'Try haldi doodh — it reduces inflammation and boosts energy 🥛', 'A 10-minute power nap can reset your energy levels completely ⏰'],
  sad: ['Your feelings are valid. Be gentle with yourself today 💙', 'Try talking to someone you trust — connection heals 🤝', 'Dark chocolate and a warm bath are genuinely therapeutic today 🍫'],
  anxious: ['Breathe slowly — 4 counts in, hold 4, out 4. Repeat 5 times 🌬️', 'Write down 3 things you can control right now 📝', 'Chamomile tea and light yoga reduce anxiety naturally 🍵'],
  irritable: ['Your feelings are valid — hormones can do this. Be kind to yourself 💕', 'Step outside for 10 minutes of fresh air. It genuinely helps 🌿', 'Avoid caffeine today — it amplifies irritability during your cycle ☕']
};

// Log mood
router.post('/log', auth, async (req, res) => {
  try {
    const { mood, energyLevel, stressLevel, journalEntry, gratitude } = req.body;
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const user = await User.findById(req.user._id);
    user.avatar.mood = mood;
    await user.save();

    const existing = await Mood.findOne({ userId: req.user._id, date: { $gte: today } });
    if (existing) {
      Object.assign(existing, { mood, energyLevel, stressLevel, journalEntry, gratitude });
      await existing.save();
      const tips = wellnessTips[mood] || wellnessTips.neutral;
      const tip = tips[Math.floor(Math.random() * tips.length)];
      return res.json({ mood: existing, tip, message: 'Mood updated', user });
    }

    const newMood = new Mood({ userId: req.user._id, date: new Date(), mood, energyLevel, stressLevel, journalEntry, gratitude });
    await newMood.save();
    const tips = wellnessTips[mood] || wellnessTips.neutral;
    const tip = tips[Math.floor(Math.random() * tips.length)];
    res.status(201).json({ mood: newMood, tip, message: 'Mood logged', user });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// Get mood history
router.get('/history', auth, async (req, res) => {
  try {
    const moods = await Mood.find({ userId: req.user._id }).sort({ date: -1 }).limit(30);
    res.json(moods);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
