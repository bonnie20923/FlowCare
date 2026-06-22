const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const User = require('../models/User');

// Register
router.post('/register', async (req, res) => {
  try {
    const { name, email, password, age, condition } = req.body;
    const existing = await User.findOne({ email });
    if (existing) return res.status(400).json({ message: 'Email already registered' });
    const user = new User({ name, email, password, age, condition });
    await user.save();
    const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET, { expiresIn: '30d' });
    res.status(201).json({ token, user: { id: user._id, name: user.name, email: user.email, age: user.age, condition: user.condition, avatar: user.avatar, gamification: user.gamification, avatarCustomization: user.avatarCustomization, physicalProfile: user.physicalProfile } });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// Login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ message: 'Invalid credentials' });
    const isMatch = await user.comparePassword(password);
    if (!isMatch) return res.status(400).json({ message: 'Invalid credentials' });
    const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET, { expiresIn: '30d' });
    res.json({ token, user: { id: user._id, name: user.name, email: user.email, age: user.age, condition: user.condition, avatar: user.avatar, gamification: user.gamification, avatarCustomization: user.avatarCustomization, physicalProfile: user.physicalProfile } });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// Get current user
router.get('/me', require('../middleware/auth'), async (req, res) => {
  res.json(req.user);
});

// Update profile and avatar customization
router.put('/profile', require('../middleware/auth'), async (req, res) => {
  try {
    const { age, physicalProfile, avatarCustomization, condition } = req.body;
    const user = req.user;

    if (age !== undefined) user.age = age;
    if (condition !== undefined) user.condition = condition;
    
    if (physicalProfile) {
      if (physicalProfile.weight !== undefined) user.physicalProfile.weight = physicalProfile.weight;
      if (physicalProfile.height !== undefined) user.physicalProfile.height = physicalProfile.height;
      if (physicalProfile.activityLevel !== undefined) user.physicalProfile.activityLevel = physicalProfile.activityLevel;
    }

    if (avatarCustomization) {
      if (avatarCustomization.skinColor !== undefined) user.avatarCustomization.skinColor = avatarCustomization.skinColor;
      if (avatarCustomization.top !== undefined) user.avatarCustomization.top = avatarCustomization.top;
      if (avatarCustomization.hairColor !== undefined) user.avatarCustomization.hairColor = avatarCustomization.hairColor;
      if (avatarCustomization.eyes !== undefined) user.avatarCustomization.eyes = avatarCustomization.eyes;
      if (avatarCustomization.eyebrows !== undefined) user.avatarCustomization.eyebrows = avatarCustomization.eyebrows;
      if (avatarCustomization.mouth !== undefined) user.avatarCustomization.mouth = avatarCustomization.mouth;
      if (avatarCustomization.clothing !== undefined) user.avatarCustomization.clothing = avatarCustomization.clothing;
      if (avatarCustomization.clothingColor !== undefined) user.avatarCustomization.clothingColor = avatarCustomization.clothingColor;
    }

    await user.save();
    res.json({
      message: 'Profile updated successfully',
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        age: user.age,
        condition: user.condition,
        avatar: user.avatar,
        gamification: user.gamification,
        avatarCustomization: user.avatarCustomization,
        physicalProfile: user.physicalProfile
      }
    });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

module.exports = router;
