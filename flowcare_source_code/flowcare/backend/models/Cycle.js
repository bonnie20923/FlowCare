const mongoose = require('mongoose');
const { createModelProxy } = require('./fallbackHelper');


const cycleSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  startDate: { type: Date, required: true },
  endDate: { type: Date },
  cycleLength: { type: Number },
  periodLength: { type: Number },
  isDelayed: { type: Boolean, default: false },
  delayDays: { type: Number, default: 0 },
  notes: { type: String },
  createdAt: { type: Date, default: Date.now }
});

// Register with Mongoose
mongoose.model('Cycle', cycleSchema);

module.exports = createModelProxy('Cycle', 'cycles');

