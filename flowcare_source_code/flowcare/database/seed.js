/**
 * FlowCare - Database Seed File
 * Run: node database/seed.js
 * This creates demo users and sample data for testing/demo purposes
 */

require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

// ── MODELS ──
const User = require('../backend/models/User');
const Cycle = require('../backend/models/Cycle');
const Symptom = require('../backend/models/Symptom');
const Mood = require('../backend/models/Mood');

async function seed() {
  try {
    console.log('🌸 Connecting to MongoDB...');
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connected!');

    // Clear existing demo data
    console.log('🧹 Clearing existing demo data...');
    await User.deleteMany({ email: { $in: ['demo@flowcare.com', 'pcos@flowcare.com'] } });

    // ── CREATE DEMO USER 1: General Wellness ──
    console.log('👤 Creating demo user 1 (General Wellness)...');
    const demoUser = new User({
      name: 'Priya',
      email: 'demo@flowcare.com',
      password: 'demo1234',
      age: 22,
      condition: 'general',
      avatar: { level: 3, mood: 'happy', name: 'Flora' },
      gamification: {
        healthScore: 72,
        streaks: { nutrition: 5, hydration: 7, exercise: 4, overall: 4 },
        badges: ['first_log', 'streak_3', 'hydration_7'],
        level: 3,
        xp: 250,
        lastActive: new Date()
      },
      cycle: {
        lastPeriodStart: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000), // 14 days ago
        lastPeriodEnd: new Date(Date.now() - 9 * 24 * 60 * 60 * 1000),   // 9 days ago
        averageCycleLength: 28,
        averagePeriodLength: 5
      }
    });
    await demoUser.save();

    // ── CREATE DEMO USER 2: PCOS ──
    console.log('👤 Creating demo user 2 (PCOS)...');
    const pcosUser = new User({
      name: 'Ananya',
      email: 'pcos@flowcare.com',
      password: 'demo1234',
      age: 24,
      condition: 'pcos',
      avatar: { level: 2, mood: 'neutral', name: 'Flora' },
      gamification: {
        healthScore: 58,
        streaks: { nutrition: 3, hydration: 3, exercise: 2, overall: 2 },
        badges: ['first_log', 'streak_3'],
        level: 2,
        xp: 130,
        lastActive: new Date()
      },
      cycle: {
        lastPeriodStart: new Date(Date.now() - 35 * 24 * 60 * 60 * 1000), // 35 days ago - delayed!
        lastPeriodEnd: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
        averageCycleLength: 32,
        averagePeriodLength: 6
      }
    });
    await pcosUser.save();

    // ── SEED CYCLE HISTORY for demo user ──
    console.log('📅 Seeding cycle history...');
    const cycleHistory = [
      { userId: demoUser._id, startDate: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000), endDate: new Date(Date.now() - 9 * 24 * 60 * 60 * 1000), isDelayed: false },
      { userId: demoUser._id, startDate: new Date(Date.now() - 42 * 24 * 60 * 60 * 1000), endDate: new Date(Date.now() - 37 * 24 * 60 * 60 * 1000), isDelayed: false },
      { userId: demoUser._id, startDate: new Date(Date.now() - 70 * 24 * 60 * 60 * 1000), endDate: new Date(Date.now() - 65 * 24 * 60 * 60 * 1000), isDelayed: false },
    ];
    await Cycle.insertMany(cycleHistory);

    // ── SEED SYMPTOMS for demo user (last 15 days) ──
    console.log('💊 Seeding symptoms...');
    const symptoms = [];
    for (let i = 15; i >= 0; i--) {
      const date = new Date(Date.now() - i * 24 * 60 * 60 * 1000);
      const isPeriod = i >= 9 && i <= 14;
      symptoms.push({
        userId: demoUser._id,
        date,
        symptoms: {
          cramps: isPeriod ? Math.floor(Math.random() * 3) + 2 : Math.floor(Math.random() * 2),
          bloating: isPeriod ? Math.floor(Math.random() * 3) + 1 : Math.floor(Math.random() * 2),
          backPain: isPeriod ? Math.floor(Math.random() * 2) + 1 : 0,
          fatigue: isPeriod ? Math.floor(Math.random() * 3) + 2 : Math.floor(Math.random() * 2),
          headache: Math.floor(Math.random() * 2),
          moodSwings: isPeriod ? Math.floor(Math.random() * 3) + 1 : Math.floor(Math.random() * 2),
          nausea: isPeriod ? Math.floor(Math.random() * 2) : 0,
          breastTenderness: 0
        },
        mood: isPeriod ? ['tired', 'sad', 'irritable'][Math.floor(Math.random() * 3)] : ['happy', 'neutral', 'energetic'][Math.floor(Math.random() * 3)],
        flow: isPeriod ? ['medium', 'heavy', 'light'][Math.floor(Math.random() * 3)] : 'none'
      });
    }
    await Symptom.insertMany(symptoms);

    // ── SEED MOOD HISTORY for demo user ──
    console.log('😊 Seeding mood history...');
    const moods = [];
    const moodOptions = ['happy', 'energetic', 'neutral', 'tired', 'sad', 'anxious', 'irritable'];
    const journals = [
      'Feeling much better today after the yoga session!',
      'Period started today, feeling some cramps but managing well.',
      'Really stressed about exams but trying to stay calm.',
      'Had a good day! Tried the rajma chawal recipe Flora suggested.',
      'Feeling bloated but the haldi doodh helped a lot.',
      'Energy is back! Going for a walk this evening.',
      'A bit anxious today but journaling is helping.'
    ];
    for (let i = 7; i >= 0; i--) {
      const date = new Date(Date.now() - i * 24 * 60 * 60 * 1000);
      moods.push({
        userId: demoUser._id,
        date,
        mood: moodOptions[Math.floor(Math.random() * moodOptions.length)],
        energyLevel: Math.floor(Math.random() * 3) + 2,
        stressLevel: Math.floor(Math.random() * 3) + 1,
        journalEntry: journals[Math.floor(Math.random() * journals.length)],
        gratitude: ['My health', 'FlowCare app', 'Good food today', 'Rest day', 'Friends support'][Math.floor(Math.random() * 5)]
      });
    }
    await Mood.insertMany(moods);

    console.log('\n✅ ✅ ✅ Database seeded successfully!\n');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('🌸 DEMO ACCOUNTS CREATED:');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('👤 General User:');
    console.log('   Email:    demo@flowcare.com');
    console.log('   Password: demo1234');
    console.log('   Profile:  General Wellness • Level 3 • 72 Health Score');
    console.log('');
    console.log('👤 PCOS User:');
    console.log('   Email:    pcos@flowcare.com');
    console.log('   Password: demo1234');
    console.log('   Profile:  PCOS • Level 2 • Delayed Period');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('🚀 Run: node server.js');
    console.log('🌐 Open: http://localhost:3000');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

    await mongoose.disconnect();
  } catch (err) {
    console.error('❌ Seed error:', err.message);
    process.exit(1);
  }
}

seed();
