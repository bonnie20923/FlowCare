const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const { createModelProxy } = require('./fallbackHelper');


const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  age: { type: Number },
  condition: {
    type: String,
    enum: ['general', 'pcos', 'endometriosis', 'thyroid', 'irregular'],
    default: 'general'
  },
  avatar: {
    level: { type: Number, default: 1 },
    mood: { type: String, default: 'happy' }, // happy, tired, glowing, sad, anxious
    name: { type: String, default: 'Flora' }
  },
  avatarCustomization: {
    skinColor: { type: String, default: 'edb98a' },
    top: { type: String, default: 'longButNotTooLong' },
    hairColor: { type: String, default: 'a55728' },
    eyes: { type: String, default: 'happy' },
    eyebrows: { type: String, default: 'default' },
    mouth: { type: String, default: 'smile' },
    clothing: { type: String, default: 'collarAndSweater' },
    clothingColor: { type: String, default: 'ff69b4' }
  },
  physicalProfile: {
    weight: { type: Number, default: 60 }, // default weight in kg
    height: { type: Number, default: 160 }, // default height in cm
    activityLevel: { type: String, enum: ['sedentary', 'moderate', 'active'], default: 'moderate' }
  },
  gamification: {
    healthScore: { type: Number, default: 50 },
    streaks: {
      nutrition: { type: Number, default: 0 },
      hydration: { type: Number, default: 0 },
      exercise: { type: Number, default: 0 },
      overall: { type: Number, default: 0 }
    },
    badges: [{ type: String }],
    claimedCosmetics: [{ type: String }],
    level: { type: Number, default: 1 },
    xp: { type: Number, default: 0 },
    lastActive: { type: Date, default: Date.now }
  },
  cycle: {
    lastPeriodStart: { type: Date },
    lastPeriodEnd: { type: Date },
    averageCycleLength: { type: Number, default: 28 },
    averagePeriodLength: { type: Number, default: 5 }
  },
  createdAt: { type: Date, default: Date.now }
});

userSchema.pre('save', async function() {
  if (!this.isModified('password')) return;
  this.password = await bcrypt.hash(this.password, 12);
});

userSchema.methods.comparePassword = async function(candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

// Register model with mongoose
mongoose.model('User', userSchema);

module.exports = createModelProxy('User', 'users');

