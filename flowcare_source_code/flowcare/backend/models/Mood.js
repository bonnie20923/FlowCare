const mongoose = require('mongoose');
const { createModelProxy } = require('./fallbackHelper');


const moodSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  date: { type: Date, required: true },
  mood: { type: String, enum: ['happy', 'neutral', 'sad', 'anxious', 'irritable', 'energetic', 'tired'], required: true },
  energyLevel: { type: Number, min: 1, max: 5 },
  stressLevel: { type: Number, min: 1, max: 5 },
  journalEntry: { type: String },
  gratitude: { type: String },
  createdAt: { type: Date, default: Date.now }
});

// Register with Mongoose
mongoose.model('Mood', moodSchema);

module.exports = createModelProxy('Mood', 'moods');

