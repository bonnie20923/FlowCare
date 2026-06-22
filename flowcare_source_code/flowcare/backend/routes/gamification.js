const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const User = require('../models/User');

const BADGES = {
  first_log: { id: 'first_log', name: 'First Step', emoji: '🌱', desc: 'Logged your first period' },
  streak_3: { id: 'streak_3', name: 'On a Roll', emoji: '🔥', desc: '3-day healthy streak' },
  streak_7: { id: 'streak_7', name: 'Week Warrior', emoji: '⚡', desc: '7-day healthy streak' },
  streak_14: { id: 'streak_14', name: 'Fortnight Champion', emoji: '💪', desc: '14-day healthy streak' },
  streak_30: { id: 'streak_30', name: 'Monthly Maven', emoji: '🌟', desc: '30-day healthy streak' },
  hydration_7: { id: 'hydration_7', name: 'Hydration Hero', emoji: '💧', desc: '7 days of hydration tracking' },
  nutrition_7: { id: 'nutrition_7', name: 'Nutrition Ninja', emoji: '🥗', desc: '7 days of healthy eating' },
  exercise_7: { id: 'exercise_7', name: 'Yoga Queen', emoji: '🧘', desc: '7 days of exercise' },
  score_75: { id: 'score_75', name: 'Health Hero', emoji: '🏆', desc: 'Period Health Score above 75' },
  score_90: { id: 'score_90', name: 'Wellness Legend', emoji: '👑', desc: 'Period Health Score above 90' },
  cheat_day: { id: 'cheat_day', name: 'Cheat Day Earned', emoji: '🍕', desc: 'Completed 7-day streak — treat yourself!' },
};

// Update daily habit completion
router.post('/complete', auth, async (req, res) => {
  try {
    const { habit } = req.body; // nutrition, hydration, exercise
    const user = await User.findById(req.user._id);
    const today = new Date();
    const lastActive = new Date(user.gamification.lastActive);
    const dayDiff = Math.floor((today - lastActive) / (1000 * 60 * 60 * 24));

    // Reset streak if missed more than 1 day
    if (dayDiff > 1) user.gamification.streaks[habit] = 0;

    user.gamification.streaks[habit] += 1;
    user.gamification.streaks.overall = Math.min(
      user.gamification.streaks.nutrition,
      user.gamification.streaks.hydration,
      user.gamification.streaks.exercise
    );
    user.gamification.xp += 10;
    user.gamification.lastActive = today;

    // Level up every 100 XP
    user.gamification.level = Math.floor(user.gamification.xp / 100) + 1;

    // Calculate health score
    const streakBonus = Math.min(user.gamification.streaks.overall * 2, 30);
    user.gamification.healthScore = Math.min(50 + streakBonus + (user.gamification.level * 5), 100);

    // Update avatar mood based on health score
    const score = user.gamification.healthScore;
    if (score >= 85) user.avatar.mood = 'glowing';
    else if (score >= 65) user.avatar.mood = 'happy';
    else if (score >= 40) user.avatar.mood = 'neutral';
    else user.avatar.mood = 'tired';

    user.avatar.level = user.gamification.level;

    // Check and award badges
    const newBadges = [];
    const earned = user.gamification.badges;

    if (!earned.includes('streak_3') && user.gamification.streaks.overall >= 3) { earned.push('streak_3'); newBadges.push(BADGES.streak_3); }
    if (!earned.includes('streak_7') && user.gamification.streaks.overall >= 7) { earned.push('streak_7'); newBadges.push(BADGES.streak_7); newBadges.push(BADGES.cheat_day); earned.push('cheat_day'); }
    if (!earned.includes('streak_14') && user.gamification.streaks.overall >= 14) { earned.push('streak_14'); newBadges.push(BADGES.streak_14); }
    if (!earned.includes('streak_30') && user.gamification.streaks.overall >= 30) { earned.push('streak_30'); newBadges.push(BADGES.streak_30); }
    if (!earned.includes(`${habit}_7`) && user.gamification.streaks[habit] >= 7) { earned.push(`${habit}_7`); newBadges.push(BADGES[`${habit}_7`]); }
    if (!earned.includes('score_75') && user.gamification.healthScore >= 75) { earned.push('score_75'); newBadges.push(BADGES.score_75); }
    if (!earned.includes('score_90') && user.gamification.healthScore >= 90) { earned.push('score_90'); newBadges.push(BADGES.score_90); }

    await user.save();
    res.json({ gamification: user.gamification, avatar: user.avatar, newBadges });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// Get gamification status
router.get('/status', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    const earnedBadges = user.gamification.badges.map(b => BADGES[b]).filter(Boolean);
    const allBadges = Object.values(BADGES).map(b => ({ ...b, earned: user.gamification.badges.includes(b.id) }));
    res.json({ gamification: user.gamification, avatar: user.avatar, earnedBadges, allBadges });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Claim cosmetic reward
router.post('/claim', auth, async (req, res) => {
  try {
    const { item } = req.body;
    const user = await User.findById(req.user._id);
    if (!user.gamification.claimedCosmetics) {
      user.gamification.claimedCosmetics = [];
    }
    if (!user.gamification.claimedCosmetics.includes(item)) {
      user.gamification.claimedCosmetics.push(item);
      await user.save();
    }
    res.json({ success: true, claimedCosmetics: user.gamification.claimedCosmetics });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
