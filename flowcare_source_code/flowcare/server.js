const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));
app.use(express.static(path.join(__dirname, 'frontend')));

// Routes
app.use('/api/auth', require('./backend/routes/auth'));
app.use('/api/cycle', require('./backend/routes/cycle'));
app.use('/api/symptoms', require('./backend/routes/symptoms'));
app.use('/api/gamification', require('./backend/routes/gamification'));
app.use('/api/chatbot', require('./backend/routes/chatbot'));
app.use('/api/mood', require('./backend/routes/mood'));
app.use('/api/diet', require('./backend/routes/diet'));

// ── DiceBear Avatar Proxy (avoids browser CORS/network issues + injects cute anime eyes) ──
function makeCuteEyes(svgText) {
  const defaultCuteEyes = `
    <g fill-opacity="1">
      <!-- Left Cute Eye -->
      <ellipse cx="30" cy="22" rx="7.5" ry="8.5" fill="#2d1d18"/>
      <circle cx="27.5" cy="19.5" r="2.8" fill="#ffffff"/>
      <circle cx="32.2" cy="24.2" r="1.3" fill="#ffffff"/>
      
      <!-- Right Cute Eye -->
      <ellipse cx="82" cy="22" rx="7.5" ry="8.5" fill="#2d1d18"/>
      <circle cx="79.5" cy="19.5" r="2.8" fill="#ffffff"/>
      <circle cx="84.2" cy="24.2" r="1.3" fill="#ffffff"/>
    </g>
  `;

  const cuteLeftEye = `
    <g fill-opacity="1">
      <ellipse cx="30" cy="22" rx="7.5" ry="8.5" fill="#2d1d18"/>
      <circle cx="27.5" cy="19.5" r="2.8" fill="#ffffff"/>
      <circle cx="32.2" cy="24.2" r="1.3" fill="#ffffff"/>
    </g>
  `;

  const cuteRightEye = `
    <g fill-opacity="1">
      <ellipse cx="82" cy="22" rx="7.5" ry="8.5" fill="#2d1d18"/>
      <circle cx="79.5" cy="19.5" r="2.8" fill="#ffffff"/>
      <circle cx="84.2" cy="24.2" r="1.3" fill="#ffffff"/>
    </g>
  `;

  // 1. Match default dot eyes (both eyes are dots, any fill or fill-opacity)
  const defaultRegex = /<path\s+d="M36\s+22a6\s+6\s+0\s+1\s+1-12\s+0\s+6\s+6\s+0\s+0\s+1\s+12\s+0ZM88\s+22a6\s+6\s+0\s+1\s+1-12\s+0\s+6\s+6\s+0\s+0\s+1\s+12\s+0Z"[^>]*\/>/i;
  if (defaultRegex.test(svgText)) {
    return svgText.replace(defaultRegex, defaultCuteEyes);
  }

  // 2. Match single left dot in wink
  const winkLeftRegex = /<path\s+d="M36\s+22a6\s+6\s+0\s+1\s+1-12\s+0\s+6\s+6\s+0\s+0\s+1\s+12\s+0Z"[^>]*\/>/i;
  if (winkLeftRegex.test(svgText)) {
    return svgText.replace(winkLeftRegex, cuteLeftEye);
  }

  // 3. Match single right dot in winkWacky or others
  const winkWackyRightRegex = /<circle\s+cx="82"\s+cy="22"\s+r="6"[^>]*\/>/i;
  if (winkWackyRightRegex.test(svgText)) {
    return svgText.replace(winkWackyRightRegex, cuteRightEye);
  }

  // 4. Fallback string matching for safety
  const pathD = 'M36 22a6 6 0 1 1-12 0 6 6 0 0 1 12 0ZM88 22a6 6 0 1 1-12 0 6 6 0 0 1 12 0Z';
  if (svgText.includes(pathD)) {
    const startIdx = svgText.indexOf('<path d="' + pathD);
    if (startIdx !== -1) {
      const endIdx = svgText.indexOf('/>', startIdx);
      if (endIdx !== -1) {
        const fullTag = svgText.slice(startIdx, endIdx + 2);
        return svgText.replace(fullTag, defaultCuteEyes);
      }
    }
  }

  const leftPathD = 'M36 22a6 6 0 1 1-12 0 6 6 0 0 1 12 0Z';
  if (svgText.includes(leftPathD)) {
    const startIdx = svgText.indexOf('<path d="' + leftPathD);
    if (startIdx !== -1) {
      const endIdx = svgText.indexOf('/>', startIdx);
      if (endIdx !== -1) {
        const fullTag = svgText.slice(startIdx, endIdx + 2);
        return svgText.replace(fullTag, cuteLeftEye);
      }
    }
  }

  return svgText;
}

app.get('/api/avatar-preview', (req, res) => {
  const https = require('https');
  const qs = new URLSearchParams(req.query).toString();
  const url = `https://api.dicebear.com/9.x/avataaars/svg?${qs}`;
  https.get(url, (apiRes) => {
    let body = '';
    apiRes.on('data', chunk => body += chunk);
    apiRes.on('end', () => {
      res.setHeader('Content-Type', 'image/svg+xml');
      res.setHeader('Cache-Control', 'public, max-age=60');
      res.send(makeCuteEyes(body));
    });
  }).on('error', (err) => {
    res.status(500).json({ error: err.message });
  });
});


// Serve frontend pages
app.get('/', (req, res) => res.sendFile(path.join(__dirname, 'frontend', 'index.html')));
app.get('/dashboard', (req, res) => res.sendFile(path.join(__dirname, 'frontend', 'pages', 'dashboard.html')));
app.get('/tracker', (req, res) => res.sendFile(path.join(__dirname, 'frontend', 'pages', 'tracker.html')));
app.get('/diet', (req, res) => res.sendFile(path.join(__dirname, 'frontend', 'pages', 'diet.html')));
app.get('/chatbot', (req, res) => res.sendFile(path.join(__dirname, 'frontend', 'pages', 'chatbot.html')));
app.get('/gamification', (req, res) => res.sendFile(path.join(__dirname, 'frontend', 'pages', 'gamification.html')));
app.get('/mood', (req, res) => res.sendFile(path.join(__dirname, 'frontend', 'pages', 'mood.html')));
app.get('/delayed', (req, res) => res.sendFile(path.join(__dirname, 'frontend', 'pages', 'delayed.html')));
app.get('/insights', (req, res) => res.sendFile(path.join(__dirname, 'frontend', 'pages', 'insights.html')));
app.get('/avatar-setup', (req, res) => res.sendFile(path.join(__dirname, 'frontend', 'pages', 'avatar-setup.html')));

// Connect to MongoDB with retry
function connectDB(retries = 3, delay = 4000) {
  mongoose.connect(process.env.MONGODB_URI)
    .then(() => {
      console.log('✅ MongoDB Connected Successfully!');
    })
    .catch(err => {
      console.log(`❌ MongoDB connection attempt failed (retries left: ${retries}):`, err.message);
      if (retries > 0) {
        console.log(`🔄 Retrying database connection in ${delay / 1000}s...`);
        console.log(`🌸 [Local Mode] FlowCare will use local JSON database fallback (database/local_db.json) in the meantime.`);
        setTimeout(() => connectDB(retries - 1, delay), delay);
      } else {
        console.log(`⚠️ MongoDB connection unavailable after all attempts.`);
        console.log(`🌸 [Local Mode Active] FlowCare is fully operational using local JSON database fallback (database/local_db.json).`);
      }
    });
}
connectDB();

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`🌸 FlowCare running on http://localhost:${PORT}`));
