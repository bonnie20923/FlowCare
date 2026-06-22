const fs = require('fs');
const path = require('path');
const bcrypt = require('bcryptjs');

const dbPath = path.join(__dirname, 'local_db.json');

// Initialize empty DB if it doesn't exist
if (!fs.existsSync(dbPath)) {
  fs.writeFileSync(dbPath, JSON.stringify({
    users: [],
    cycles: [],
    symptoms: [],
    moods: []
  }, null, 2));
}

function readDB() {
  try {
    return JSON.parse(fs.readFileSync(dbPath, 'utf8'));
  } catch (err) {
    return { users: [], cycles: [], symptoms: [], moods: [] };
  }
}

function writeDB(data) {
  fs.writeFileSync(dbPath, JSON.stringify(data, null, 2));
}

// Generate unique ID
function generateId() {
  return Math.random().toString(16).substring(2, 10) + Math.random().toString(16).substring(2, 10);
}

function mergeDefaults(target, defaults) {
  for (const key of Object.keys(defaults)) {
    if (target[key] === undefined) {
      target[key] = JSON.parse(JSON.stringify(defaults[key]));
    } else if (typeof defaults[key] === 'object' && defaults[key] !== null) {
      if (typeof target[key] !== 'object' || target[key] === null) {
        target[key] = JSON.parse(JSON.stringify(defaults[key]));
      } else {
        mergeDefaults(target[key], defaults[key]);
      }
    }
  }
  return target;
}

const userDefaults = {
  name: '',
  email: '',
  password: '',
  age: 22,
  condition: 'general',
  avatar: {
    level: 1,
    mood: 'happy',
    name: 'Flora'
  },
  avatarCustomization: {
    skinColor: 'edb98a',
    top: 'longButNotTooLong',
    hairColor: 'a55728',
    eyes: 'happy',
    eyebrows: 'default',
    mouth: 'smile',
    clothing: 'collarAndSweater',
    clothingColor: 'ff69b4'
  },
  physicalProfile: {
    weight: 60,
    height: 160,
    activityLevel: 'moderate'
  },
  gamification: {
    healthScore: 50,
    streaks: {
      nutrition: 0,
      hydration: 0,
      exercise: 0,
      overall: 0
    },
    badges: [],
    level: 1,
    xp: 0,
    lastActive: new Date().toISOString()
  },
  cycle: {
    averageCycleLength: 28,
    averagePeriodLength: 5
  }
};

const symptomDefaults = {
  symptoms: {
    cramps: 0,
    bloating: 0,
    backPain: 0,
    fatigue: 0,
    headache: 0,
    moodSwings: 0,
    nausea: 0,
    breastTenderness: 0
  },
  mood: 'neutral',
  flow: 'none',
  notes: ''
};

const cycleDefaults = {
  isDelayed: false,
  delayDays: 0,
  notes: ''
};

const moodDefaults = {
  energyLevel: 3,
  stressLevel: 3,
  journalEntry: '',
  gratitude: ''
};

const defaultsRegistry = {
  users: userDefaults,
  symptoms: symptomDefaults,
  cycles: cycleDefaults,
  moods: moodDefaults
};

class MockModel {
  constructor(collectionName, data = {}) {
    this._collectionName = collectionName;
    Object.assign(this, data);
    
    // Apply defaults
    const defaults = defaultsRegistry[collectionName];
    if (defaults) {
      mergeDefaults(this, defaults);
    }
  }

  async save() {
    const db = readDB();
    const collection = db[this._collectionName];

    // Password hashing for User
    if (this._collectionName === 'users' && this.password && !this.password.startsWith('$2a$')) {
      this.password = await bcrypt.hash(this.password, 12);
    }

    if (!this._id) {
      this._id = generateId();
      this.createdAt = new Date().toISOString();
      collection.push(this.toJSON());
    } else {
      const idx = collection.findIndex(item => item._id === this._id);
      if (idx !== -1) {
        collection[idx] = this.toJSON();
      } else {
        collection.push(this.toJSON());
      }
    }

    writeDB(db);
    return this;
  }

  toJSON() {
    const copy = { ...this };
    delete copy._collectionName;
    return copy;
  }

  async comparePassword(candidatePassword) {
    if (!this.password) return false;
    return await bcrypt.compare(candidatePassword, this.password);
  }

  isModified(field) {
    return true;
  }
}

function matchQuery(item, query) {
  for (const [key, value] of Object.entries(query)) {
    if (value && typeof value === 'object' && !Array.isArray(value) && !(value instanceof Date)) {
      // Handle operators like $gte, $lt
      if ('$gte' in value || '$lt' in value) {
        const val = new Date(item[key]);
        if ('$gte' in value && val < new Date(value.$gte)) return false;
        if ('$lt' in value && val >= new Date(value.$lt)) return false;
      } else {
        // Nested object match
        if (!item[key] || !matchQuery(item[key], value)) return false;
      }
    } else {
      // Comparison
      const itemVal = item[key] instanceof Date ? item[key].toISOString() : String(item[key]);
      const queryVal = value instanceof Date ? value.toISOString() : String(value);
      if (itemVal !== queryVal) return false;
    }
  }
  return true;
}

function createStaticMethods(collectionName) {
  return {
    async findOne(query) {
      const db = readDB();
      const collection = db[collectionName];
      const found = collection.find(item => matchQuery(item, query));
      return found ? new MockModel(collectionName, found) : null;
    },

    async findById(id) {
      const db = readDB();
      const collection = db[collectionName];
      const found = collection.find(item => item._id === String(id));
      const res = found ? new MockModel(collectionName, found) : null;
      if (res) {
        res.select = function() { return this; };
      }
      return res;
    },

    async findByIdAndUpdate(id, update, options = {}) {
      const db = readDB();
      const collection = db[collectionName];
      const idx = collection.findIndex(item => item._id === String(id));
      if (idx === -1) return null;

      const item = collection[idx];
      
      // Perform nested updates
      for (const [key, value] of Object.entries(update)) {
        if (key.includes('.')) {
          const parts = key.split('.');
          let current = item;
          for (let i = 0; i < parts.length - 1; i++) {
            current[parts[i]] = current[parts[i]] || {};
            current = current[parts[i]];
          }
          current[parts[parts.length - 1]] = value;
        } else {
          item[key] = value;
        }
      }

      writeDB(db);
      return new MockModel(collectionName, item);
    },

    find(query = {}) {
      const db = readDB();
      const collection = db[collectionName];
      let results = collection.filter(item => matchQuery(item, query))
                              .map(item => new MockModel(collectionName, item));

      // Return a chainable object for .sort(), .limit()
      const chain = {
        results,
        sort(sortObj) {
          const key = Object.keys(sortObj)[0];
          const order = sortObj[key];
          this.results.sort((a, b) => {
            const valA = a[key];
            const valB = b[key];
            if (valA < valB) return order === -1 ? 1 : -1;
            if (valA > valB) return order === -1 ? -1 : 1;
            return 0;
          });
          return this;
        },
        limit(n) {
          this.results = this.results.slice(0, n);
          return this;
        },
        // Enable async/await on the chain
        then(onfulfilled) {
          return Promise.resolve(this.results).then(onfulfilled);
        }
      };
      return chain;
    }
  };
}

function getLocalModel(collectionName) {
  const StaticMethods = createStaticMethods(collectionName);
  
  function ModelConstructor(data) {
    return new MockModel(collectionName, data);
  }
  
  Object.assign(ModelConstructor, StaticMethods);
  return ModelConstructor;
}

module.exports = {
  getLocalModel,
  readDB,
  writeDB
};
