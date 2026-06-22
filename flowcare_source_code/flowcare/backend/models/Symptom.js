const mongoose = require('mongoose');
const { createModelProxy } = require('./fallbackHelper');


const symptomSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  date: { type: Date, required: true },
  symptoms: {
    cramps: { type: Number, default: 0 }, // 0-5 severity
    bloating: { type: Number, default: 0 },
    backPain: { type: Number, default: 0 },
    fatigue: { type: Number, default: 0 },
    headache: { type: Number, default: 0 },
    moodSwings: { type: Number, default: 0 },
    nausea: { type: Number, default: 0 },
    breastTenderness: { type: Number, default: 0 }
  },
  mood: {
    type: String,
    enum: ['happy', 'neutral', 'sad', 'anxious', 'irritable', 'energetic', 'tired']
  },
  flow: {
    type: String,
    enum: ['none', 'spotting', 'light', 'medium', 'heavy']
  },
  notes: { type: String },
  createdAt: { type: Date, default: Date.now }
});

// Register with Mongoose
mongoose.model('Symptom', symptomSchema);

module.exports = createModelProxy('Symptom', 'symptoms');

