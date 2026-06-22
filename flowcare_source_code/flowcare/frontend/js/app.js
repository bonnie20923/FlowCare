// ── API HELPER ──
const API = {
  base: '/api',

  getToken() { return localStorage.getItem('fc_token'); },
  getUser() { const u = localStorage.getItem('fc_user'); return u ? JSON.parse(u) : null; },
  setAuth(token, user) { localStorage.setItem('fc_token', token); localStorage.setItem('fc_user', JSON.stringify(user)); },
  clearAuth() { localStorage.removeItem('fc_token'); localStorage.removeItem('fc_user'); },

  async request(path, options = {}) {
    const token = this.getToken();
    const res = await fetch(this.base + path, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...options.headers
      },
      body: options.body ? JSON.stringify(options.body) : undefined
    });
    const text = await res.text();
    let data;
    const contentType = res.headers.get('content-type');
    if (contentType && contentType.includes('application/json')) {
      try {
        data = JSON.parse(text);
      } catch (jsonErr) {
        throw new Error(text || 'Invalid JSON response from server');
      }
    } else {
      if (text && text.length < 200 && !text.includes('<!DOCTYPE html>')) {
        throw new Error(text);
      } else {
        throw new Error(`Server returned error status ${res.status}: ${res.statusText}`);
      }
    }
    if (!res.ok) throw new Error(data.message || 'Request failed');
    return data;
  },

  get(path) { return this.request(path); },
  post(path, body) { return this.request(path, { method: 'POST', body }); },
  put(path, body) { return this.request(path, { method: 'PUT', body }); },
};

// ── AUTH GUARD ──
function requireAuth() {
  if (!API.getToken()) { window.location.href = '/'; return false; }
  // Validate token with server in background — if invalid, auto-redirect to login
  API.get('/auth/me').then(function(user) {
    // Refresh the local user data with latest from server
    API.setAuth(API.getToken(), user);
  }).catch(function() {
    // Token is expired or invalid — clear and redirect to login
    API.clearAuth();
    window.location.href = '/';
  });
  return true;
}

function requireGuest() {
  if (API.getToken()) { window.location.href = '/dashboard'; return false; }
  return true;
}

// ── TOAST ──
function showToast(message, type = 'default', duration = 3500) {
  let container = document.querySelector('.toast-container');
  if (!container) {
    container = document.createElement('div');
    container.className = 'toast-container';
    document.body.appendChild(container);
  }
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  const icons = { success: '✅', error: '❌', badge: '🏆', default: '🌸' };
  toast.innerHTML = `<span>${icons[type] || '🌸'}</span><span>${message}</span>`;
  container.appendChild(toast);
  setTimeout(() => { toast.style.opacity = '0'; toast.style.transform = 'translateX(20px)'; toast.style.transition = 'all 0.3s'; setTimeout(() => toast.remove(), 300); }, duration);
}

// ── DICEBEAR AVATAAARS AVATAR GENERATOR (Girly Edition!) ──
// Mood-based expressions helper for avatar facial features
function getMoodCustomization(mood) {
  const c = {};
  switch (mood) {
    case 'glowing':
      c.eyes = 'hearts';
      c.eyebrows = 'raisedExcited';
      c.mouth = 'twinkle';
      break;
    case 'happy':
    case 'energetic':
      c.eyes = 'happy';
      c.eyebrows = 'default';
      c.mouth = 'smile';
      break;
    case 'tired':
      c.eyes = 'closed';
      c.eyebrows = 'sadConcerned';
      c.mouth = 'sad';
      break;
    case 'sad':
      c.eyes = 'cry';
      c.eyebrows = 'sadConcerned';
      c.mouth = 'sad';
      break;
    case 'anxious':
      c.eyes = 'side';
      c.eyebrows = 'upDown';
      c.mouth = 'grimace';
      break;
    case 'irritable':
      c.eyes = 'eyeRoll';
      c.eyebrows = 'upDown';
      c.mouth = 'grimace';
      break;
    case 'neutral':
    default:
      c.eyes = 'default';
      c.eyebrows = 'defaultNatural';
      c.mouth = 'default';
      break;
  }
  return c;
}

// Generate complete custom/mood avatar
function generateAvatar(userOrMood, size = 100) {
  let user;
  if (typeof userOrMood === 'string') {
    const mood = userOrMood;
    user = {
      name: 'Flora',
      avatar: { mood: mood },
      avatarCustomization: {
        skinColor: 'edb98a',
        top: 'longButNotTooLong',
        hairColor: 'a55728',
        clothing: 'collarAndSweater',
        clothingColor: 'ffafb9',
        ...getMoodCustomization(mood)
      }
    };
  } else {
    user = userOrMood || {};
  }

  const custom = {
    skinColor: 'edb98a',
    top: 'longButNotTooLong',
    hairColor: 'a55728',
    eyes: 'happy',
    eyebrows: 'default',
    mouth: 'smile',
    clothing: 'collarAndSweater',
    clothingColor: 'ffafb9'
  };

  if (user.avatarCustomization) {
    Object.assign(custom, user.avatarCustomization);
  }

  // Dynamic emotional alignment
  const mood = user.avatar?.mood || 'happy';
  const moodExpr = getMoodCustomization(mood);
  Object.assign(custom, moodExpr);

  // Parse colors (clean hash codes if present)
  const cleanColor = (col) => col ? col.replace('#', '') : '';
  custom.skinColor = cleanColor(custom.skinColor);
  custom.hairColor = cleanColor(custom.hairColor);
  custom.clothingColor = cleanColor(custom.clothingColor);

  // Map legacy value
  if (custom.clothing === 'collarSweater') {
    custom.clothing = 'collarAndSweater';
  }

  const params = new URLSearchParams();
  params.append('seed', user.name || 'Flora');
  params.append('skinColor', custom.skinColor);
  params.append('top', custom.top);
  params.append('hairColor', custom.hairColor);
  params.append('eyes', custom.eyes);
  params.append('eyebrows', custom.eyebrows);
  params.append('mouth', custom.mouth);
  params.append('clothing', custom.clothing);
  params.append('clothesColor', custom.clothingColor);
  params.append('beardProbability', '0');
  params.append('backgroundColor', 'transparent');

  const url = `/api/avatar-preview?${params.toString()}`;
  const actualSize = size === 1 ? 70 : size;

  return `<img src="${url}" alt="Avatar" style="width:${actualSize}px;height:${actualSize}px;border-radius:50%;object-fit:contain;background:linear-gradient(135deg,#FFF5FA 0%,#FCE4F0 100%);box-shadow:0 4px 15px rgba(181,23,78,0.15);padding:4px;" />`;
}

function renderUserAvatar(user, size = 100) {
  return generateAvatar(user, size);
}

// ── CYCLE PHASE INFO ──
const PHASE_INFO = {
  menstrual: { label: 'Menstrual Phase', emoji: '🌑', color: '#C62828', days: 'Days 1-5', desc: 'Your period is here. Rest, nourish, and be gentle with yourself.' },
  follicular: { label: 'Follicular Phase', emoji: '🌱', color: '#2E7D32', days: 'Days 6-13', desc: 'Energy is rising! Great time for new beginnings and exercise.' },
  ovulation: { label: 'Ovulation Phase', emoji: '⚡', color: '#F9A825', days: 'Days 14-16', desc: 'Peak energy and confidence. You are at your best right now!' },
  luteal: { label: 'Luteal Phase', emoji: '🌙', color: '#3949AB', days: 'Days 17-28', desc: 'Wind down and prepare. Self-care and rest are your priority.' },
  unknown: { label: 'Log Your Period', emoji: '🌸', color: '#7B1155', days: '', desc: 'Log your period to get personalised guidance.' }
};

// ── NAVBAR BUILDER ──
function buildNavbar(activePage = '') {
  const user = API.getUser();
  const score = user?.gamification?.healthScore || 50;
  return `
    <nav class="navbar">
      <a href="/dashboard" class="navbar-brand">
        <span style="font-size:24px">🌸</span>
        <span class="logo-text">FlowCare</span>
      </a>
      <ul class="navbar-nav">
        <li><a href="/dashboard" class="${activePage==='dashboard'?'active':''}"><span class="nav-icon">🏠</span>Home</a></li>
        <li><a href="/tracker" class="${activePage==='tracker'?'active':''}"><span class="nav-icon">📅</span>Tracker</a></li>
        <li><a href="/diet" class="${activePage==='diet'?'active':''}"><span class="nav-icon">🍛</span>Wellness</a></li>
        <li><a href="/chatbot" class="${activePage==='chatbot'?'active':''}"><span class="nav-icon">🤖</span>Flora AI</a></li>
        <li><a href="/gamification" class="${activePage==='gamification'?'active':''}"><span class="nav-icon">🎮</span>Rewards</a></li>
        <li><a href="/mood" class="${activePage==='mood'?'active':''}"><span class="nav-icon">😊</span>Check-In</a></li>
        <li><a href="/insights" class="${activePage==='insights'?'active':''}"><span class="nav-icon">📊</span>Insights</a></li>
      </ul>
      <div class="navbar-right">
        <span class="health-score-badge" onclick="window.location='/gamification'">❤️ Score: ${score}</span>
        <button onclick="logout()" class="btn btn-ghost btn-sm">Logout</button>
      </div>
    </nav>`;
}

function buildSidebar(activePage = '') {
  const items = [
    { href: '/dashboard', icon: '🏠', label: 'Dashboard', page: 'dashboard' },
    { href: '/tracker', icon: '📅', label: 'Cycle Tracker', page: 'tracker' },
    { href: '/diet', icon: '🍛', label: 'Diet & Exercise', page: 'diet' },
    { href: '/chatbot', icon: '🤖', label: 'Flora AI Chat', page: 'chatbot' },
    { href: '/gamification', icon: '🎮', label: 'Rewards & Badges', page: 'gamification' },
    { href: '/mood', icon: '😊', label: 'Daily Check-In', page: 'mood' },
    { href: '/delayed', icon: '⏰', label: 'Delayed Support', page: 'delayed' },
    { href: '/insights', icon: '📊', label: 'My Insights', page: 'insights' },
  ];
  return `<aside class="sidebar"><ul class="sidebar-menu">${items.map(i => `<li><a href="${i.href}" class="${activePage===i.page?'active':''}"><span class="menu-icon">${i.icon}</span>${i.label}</a></li>`).join('')}</ul></aside>`;
}

function buildMobileNav(activePage = '') {
  const items = [
    { href: '/dashboard', icon: '🏠', label: 'Home', page: 'dashboard' },
    { href: '/tracker', icon: '📅', label: 'Tracker', page: 'tracker' },
    { href: '/chatbot', icon: '🤖', label: 'Flora', page: 'chatbot' },
    { href: '/diet', icon: '🍛', label: 'Diet', page: 'diet' },
    { href: '/gamification', icon: '🎮', label: 'Rewards', page: 'gamification' },
  ];
  return `<nav class="mobile-bottom-nav">${items.map(i => `<a href="${i.href}" class="${activePage===i.page?'active':''}"><span class="nav-icon">${i.icon}</span>${i.label}</a>`).join('')}</nav>`;
}

function logout() {
  API.clearAuth();
  window.location.href = '/';
}

// ── FORMAT DATE ──
function formatDate(date) {
  return new Date(date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}

function daysAgo(date) {
  const diff = Math.floor((new Date() - new Date(date)) / (1000 * 60 * 60 * 24));
  if (diff === 0) return 'Today';
  if (diff === 1) return 'Yesterday';
  return `${diff} days ago`;
}
