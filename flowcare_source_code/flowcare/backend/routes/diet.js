const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');

const dietPlans = {
  menstrual: {
    general: {
      meals: [
        { time: 'Breakfast', meal: 'Palak paratha with curd', benefit: 'Iron-rich spinach replenishes blood loss', emoji: '🫓' },
        { time: 'Mid-Morning', meal: 'Banana with a handful of dates', benefit: 'Natural sugar boost + iron from dates', emoji: '🍌' },
        { time: 'Lunch', meal: 'Rajma chawal with salad', benefit: 'High protein and iron — reduces fatigue', emoji: '🍚' },
        { time: 'Evening', meal: 'Haldi doodh (turmeric milk)', benefit: 'Anti-inflammatory, reduces cramps', emoji: '🥛' },
        { time: 'Dinner', meal: 'Moong dal khichdi with ghee', benefit: 'Easy to digest, warming and nourishing', emoji: '🥣' }
      ],
      avoid: ['Maida products (samosa, bread)', 'Excessive chai/coffee', 'Processed and fried foods', 'Cold drinks and ice cream'],
      hydration: 'Drink 8-10 glasses of warm water. Ginger tea helps reduce cramps significantly.'
    },
    pcos: {
      meals: [
        { time: 'Breakfast', meal: 'Ragi dosa with coconut chutney', benefit: 'Low glycemic index — helps regulate blood sugar', emoji: '🫓' },
        { time: 'Mid-Morning', meal: 'Mixed seeds (flax, pumpkin, sunflower)', benefit: 'Omega-3s help balance hormones in PCOS', emoji: '🌻' },
        { time: 'Lunch', meal: 'Brown rice with dal and sabzi', benefit: 'Fibre-rich, prevents insulin spikes', emoji: '🍚' },
        { time: 'Evening', meal: 'Spearmint tea with walnuts', benefit: 'Spearmint reduces androgens in PCOS', emoji: '🍵' },
        { time: 'Dinner', meal: 'Grilled paneer with methi roti', benefit: 'Protein-rich, fenugreek aids hormone balance', emoji: '🥙' }
      ],
      avoid: ['White rice in large quantities', 'Sugary foods and mithai', 'Dairy in excess', 'Refined flour products'],
      hydration: 'Drink spearmint tea twice daily. It is clinically shown to reduce testosterone levels in PCOS.'
    },
    endometriosis: {
      meals: [
        { time: 'Breakfast', meal: 'Warm turmeric oats', benefit: 'Curcumin reduces endometriosis inflammation', emoji: '🥣' },
        { time: 'Lunch', meal: 'Dal with steamed broccoli', benefit: 'Broccoli helps liver clear excess estrogen', emoji: '🥦' },
        { time: 'Evening', meal: 'Ginger tea with walnuts', benefit: 'Omega-3 and ginger block pain pathways', emoji: '🍵' },
        { time: 'Dinner', meal: 'Quinoa and grilled veggies', benefit: 'High fiber to balance hormones', emoji: '🥗' }
      ],
      avoid: ['Red meat', 'Gluten', 'Refined sugars', 'Dairy'],
      hydration: 'Drink 3 liters of warm water with ginger.'
    },
    thyroid: {
      meals: [
        { time: 'Breakfast', meal: 'Poha with peanuts', benefit: 'Zinc for thyroid function', emoji: '🌿' },
        { time: 'Lunch', meal: 'Lentil soup with cooked spinach', benefit: 'Cooked greens are safe for thyroid', emoji: '🥣' },
        { time: 'Evening', meal: 'Brazil nuts and green tea', benefit: 'Selenium powerhouse for T4 to T3 conversion', emoji: '🌰' },
        { time: 'Dinner', meal: 'Fish or Paneer tikka', benefit: 'Protein boosts metabolism', emoji: '🥗' }
      ],
      avoid: ['Raw cabbage', 'Raw kale', 'Soy products'],
      hydration: 'Drink 2.5 litres of water. Limit caffeine which affects thyroid absorption.'
    },
    irregular: {
      meals: [
        { time: 'Breakfast', meal: 'Avocado toast or Ghee paratha', benefit: 'Healthy fats build hormones', emoji: '🥑' },
        { time: 'Lunch', meal: 'Brown rice, dal, and ghee', benefit: 'Stabilizes blood sugar and cortisol', emoji: '🍚' },
        { time: 'Evening', meal: 'Ashwagandha milk', benefit: 'Lowers stress hormones', emoji: '🥛' },
        { time: 'Dinner', meal: 'Sweet potato and chana', benefit: 'Complex carbs support cycle return', emoji: '🍠' }
      ],
      avoid: ['Skipping meals', 'Intermittent fasting', 'High caffeine'],
      hydration: 'Keep hydrated to support metabolic functions.'
    }
  },
  follicular: {
    general: {
      meals: [
        { time: 'Breakfast', meal: 'Poha with sprouts and lemon', benefit: 'Light, energising start as energy returns', emoji: '🌿' },
        { time: 'Lunch', meal: 'Dal tadka with jeera rice', benefit: 'Protein for rebuilding strength', emoji: '🍚' },
        { time: 'Evening', meal: 'Fresh fruit chaat', benefit: 'Antioxidants support follicle development', emoji: '🍎' },
        { time: 'Dinner', meal: 'Vegetable soup with multigrain roti', benefit: 'Light and fibre-rich for the recovery phase', emoji: '🥣' }
      ],
      avoid: ['Heavy oily foods', 'Late night eating'],
      hydration: 'Increase water intake to 2.5 litres. Coconut water is excellent this phase.'
    },
    pcos: {
      meals: [
        { time: 'Breakfast', meal: 'Overnight oats with chia seeds', benefit: 'Steady energy, manages insulin resistance', emoji: '🥣' },
        { time: 'Lunch', meal: 'Quinoa pulao with vegetables', benefit: 'Complete protein, low glycemic', emoji: '🍲' },
        { time: 'Evening', meal: 'Green smoothie with spinach and banana', benefit: 'Folate and magnesium for hormone support', emoji: '🥤' },
        { time: 'Dinner', meal: 'Grilled fish or tofu with salad', benefit: 'Lean protein supports metabolic health in PCOS', emoji: '🥗' }
      ],
      avoid: ['Sugary drinks', 'Processed snacks', 'White bread'],
      hydration: 'Drink 3 litres of water. Add lemon and cucumber for extra antioxidants.'
    }
  },
  ovulation: {
    general: {
      meals: [
        { time: 'Breakfast', meal: 'Idli with sambar and coconut chutney', benefit: 'Fermented foods support gut health during ovulation', emoji: '🍱' },
        { time: 'Lunch', meal: 'Chana masala with roti', benefit: 'High fibre helps flush excess oestrogen', emoji: '🫘' },
        { time: 'Evening', meal: 'Dark chocolate (70%+) with almonds', benefit: 'Magnesium boosts mood and energy at peak phase', emoji: '🍫' },
        { time: 'Dinner', meal: 'Grilled vegetables with brown rice', benefit: 'Light and antioxidant-rich for peak energy', emoji: '🥦' }
      ],
      avoid: ['Alcohol', 'Excessive caffeine', 'Fatty meats'],
      hydration: 'Stay well hydrated — you are at your most energetic now. 2.5-3 litres minimum.'
    },
    pcos: {
      meals: [
        { time: 'Breakfast', meal: 'Besan chilla with mint chutney', benefit: 'High protein, supports ovulation in PCOS', emoji: '🫓' },
        { time: 'Lunch', meal: 'Rajma with jeera brown rice', benefit: 'Zinc-rich kidney beans support healthy ovulation', emoji: '🍚' },
        { time: 'Evening', meal: 'Pumpkin seeds and sunflower seeds', benefit: 'Phase 1 of seed cycling — supports oestrogen', emoji: '🌻' },
        { time: 'Dinner', meal: 'Palak paneer with multigrain roti', benefit: 'Iron and calcium for hormonal support', emoji: '🥘' }
      ],
      avoid: ['Soy products in excess', 'Alcohol', 'Sugar'],
      hydration: 'Spearmint tea + 3 litres of water daily.'
    }
  },
  luteal: {
    general: {
      meals: [
        { time: 'Breakfast', meal: 'Banana oats with cinnamon', benefit: 'Serotonin boost — fights PMS mood swings', emoji: '🥣' },
        { time: 'Lunch', meal: 'Palak paneer with roti', benefit: 'Calcium reduces PMS symptoms significantly', emoji: '🥘' },
        { time: 'Evening', meal: 'Haldi doodh with ashwagandha', benefit: 'Reduces cortisol and PMS anxiety naturally', emoji: '🥛' },
        { time: 'Dinner', meal: 'Light khichdi with vegetables', benefit: 'Easy digestion as body prepares for period', emoji: '🥣' }
      ],
      avoid: ['Excess salt (causes bloating)', 'Alcohol (worsens PMS)', 'Caffeine after 2pm', 'Sugar spikes'],
      hydration: 'Chamomile tea at night reduces PMS anxiety. Minimum 2.5 litres water.'
    },
    pcos: {
      meals: [
        { time: 'Breakfast', meal: 'Moong dal cheela with vegetables', benefit: 'Protein stabilises blood sugar during luteal phase', emoji: '🫓' },
        { time: 'Lunch', meal: 'Sesame seeds rice with dal', benefit: 'Phase 2 seed cycling — supports progesterone', emoji: '🍚' },
        { time: 'Evening', meal: 'Walnuts and flaxseeds', benefit: 'Omega-3s reduce PCOS inflammation in luteal phase', emoji: '🌰' },
        { time: 'Dinner', meal: 'Vegetable daliya with curd', benefit: 'Easy digestion, probiotic support from curd', emoji: '🥣' }
      ],
      avoid: ['Dairy in excess', 'Refined sugar', 'Processed foods', 'Salty snacks'],
      hydration: 'Chamomile and spearmint tea blend. Stay at 2.5-3 litres water daily.'
    }
  }
};

const exercisePlans = {
  menstrual: {
    general: [
      { name: 'Child\'s Pose (Balasana)', duration: '10 Mins', benefit: 'Relieves lower back pain and cramps', emoji: '🧘' },
      { name: 'Butterfly Pose (Baddha Konasana)', duration: '15 Mins', benefit: 'Gentle stretch for cramping abdomen', emoji: '🦋' }
    ],
    pcos: [
      { name: 'Butterfly Pose', duration: '15 Mins', benefit: 'Stimulates ovaries, relieves PCOS discomfort', emoji: '🦋' },
      { name: 'Child\'s Pose', duration: '10 Mins', benefit: 'Rest and restore during heavy flow', emoji: '🌿' }
    ],
    endometriosis: [
      { name: 'Child\'s Pose', duration: '5 Mins', benefit: 'Rest and restore to manage pain', emoji: '🌿' },
      { name: 'Butterfly Pose', duration: '10 Mins', benefit: 'Opens pelvic floor, relieves endometriosis pain', emoji: '🦋' }
    ],
    thyroid: [
      { name: 'Child\'s Pose', duration: '10 Mins', benefit: 'Rest and restore for metabolic reset', emoji: '🌿' }
    ],
    irregular: [
      { name: 'Child\'s Pose', duration: '10 Mins', benefit: 'Lowers cortisol to bring back periods', emoji: '🌿' },
      { name: 'Butterfly Pose', duration: '15 Mins', benefit: 'Improves blood flow to pelvic area', emoji: '🦋' }
    ]
  },
  follicular: {
    general: [
      { name: 'Squat Energy Flow', duration: '15 Mins', benefit: 'Full body energiser as energy returns', emoji: '⚡' },
      { name: 'Warrior Poses', duration: '10 Mins', benefit: 'Builds strength and confidence in follicular phase', emoji: '💪' }
    ],
    pcos: [
      { name: 'Warrior Poses', duration: '15 Mins', benefit: 'Improves insulin sensitivity in PCOS', emoji: '⚡' },
      { name: 'Squat Flow', duration: '10 Mins', benefit: 'Builds muscle mass, helps metabolic function', emoji: '💪' }
    ]
  },
  ovulation: {
    general: [
      { name: 'Jump Squats (HIIT)', duration: '15 Mins', benefit: 'Peak phase — maximum energy available', emoji: '🔥' },
      { name: 'Warrior Power Flow', duration: '15 Mins', benefit: 'Muscle gains are highest during ovulation', emoji: '💪' }
    ],
    pcos: [
      { name: 'Jump Squats (HIIT)', duration: '15 Mins', benefit: 'Improves ovulation frequency in PCOS', emoji: '🔥' },
      { name: 'Warrior Resistance', duration: '10 Mins', benefit: 'Reduces testosterone levels in PCOS', emoji: '💪' }
    ]
  },
  luteal: {
    general: [
      { name: 'Child\'s Pose Flow', duration: '5 Mins', benefit: 'Balances mood and reduces PMS symptoms', emoji: '🧘' },
      { name: 'Butterfly Stretch', duration: '10 Mins', benefit: 'Low-impact, eases PMS bloating', emoji: '🦋' }
    ],
    pcos: [
      { name: 'Butterfly Pose (Yin Yoga)', duration: '10 Mins', benefit: 'Reduces PCOS inflammation and cortisol', emoji: '🧘' },
      { name: 'Child\'s Pose Deep Stretch', duration: '10 Mins', benefit: 'Maintains insulin sensitivity during luteal phase', emoji: '🌿' }
    ]
  }
};

// Get diet plan
router.get('/plan', auth, async (req, res) => {
  try {
    const { phase, condition } = req.query;
    const safePhase = phase || 'follicular';
    const safeCondition = condition || 'general';
    const plan = JSON.parse(JSON.stringify(
      dietPlans[safePhase]?.[safeCondition] || 
      dietPlans.menstrual?.[safeCondition] || 
      dietPlans[safePhase]?.general || 
      dietPlans.follicular.general
    ));
    
    // Personalization calculations
    const user = req.user;
    const weight = user.physicalProfile?.weight || 60;
    const height = user.physicalProfile?.height || 160;
    const age = user.age || 22;
    const activityLevel = user.physicalProfile?.activityLevel || 'moderate';

    const bmr = 10 * weight + 6.25 * height - 5 * age - 161;
    let tdeeMultiplier = 1.375;
    if (activityLevel === 'sedentary') tdeeMultiplier = 1.2;
    if (activityLevel === 'active') tdeeMultiplier = 1.55;
    const tdee = Math.round(bmr * tdeeMultiplier);

    const bmi = (weight / ((height / 100) ** 2)).toFixed(1);
    const waterLiters = (weight * 0.035).toFixed(1);
    const waterGlasses = Math.round(weight * 0.035 / 0.25);

    res.json({
      phase: safePhase,
      condition: safeCondition,
      diet: plan,
      personalization: {
        bmi,
        tdee,
        waterLiters,
        waterGlasses,
        weight,
        height,
        activityLevel
      }
    });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Get exercise plan
router.get('/exercise', auth, async (req, res) => {
  try {
    const { phase, condition } = req.query;
    const safePhase = phase || 'follicular';
    const safeCondition = condition || 'general';
    const exercises = exercisePlans[safePhase]?.[safeCondition] || exercisePlans.menstrual?.[safeCondition] || exercisePlans[safePhase]?.general || exercisePlans.follicular.general;
    res.json({ phase: safePhase, condition: safeCondition, exercises });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Clean and parse JSON response from Gemini API safely
function parseGeminiJson(text) {
  if (!text) throw new Error('Empty response from AI model');
  
  let cleanText = text.trim();
  // Remove markdown code fences if present
  if (cleanText.startsWith('```')) {
    cleanText = cleanText.replace(/^```(?:json)?\n?/i, '').replace(/\n?```$/, '');
  }
  cleanText = cleanText.trim();
  
  return JSON.parse(cleanText);
}

// Multimodal Gemini caller
async function analyzeFoodImage(base64Image, mimeType, condition, phase) {
  const modelName = 'gemini-2.5-flash';
  
  const systemPrompt = `You are Flora, a warm, professional, and friendly nutritionist specializing in menstrual health, hormonal balance, and Indian diets (PCOS, Thyroid, Endometriosis, Irregular cycles). 
Analyze the food picture provided. 
1. Identify the dish.
2. Estimate the calories.
3. Check suitability based on the user's health condition (${condition}) and current cycle phase (${phase}).
4. Write a friendly, professional response directly to the user in the 'review' field. Start with a warm tone, analyze suitability, and provide a direct suggestion. Keep it highly concise (max 2-3 sentences total). Avoid long theoretical explanations or generic paragraphs. If the food is not ideal, suggest a healthy, warm Indian alternative (e.g. ginger tea, khichdi, ragi roti) in 1 sentence.`;

  const payload = {
    contents: [
      {
        parts: [
          { text: systemPrompt },
          {
            inlineData: {
              mimeType: mimeType || 'image/jpeg',
              data: base64Image
            }
          }
        ]
      }
    ],
    generationConfig: {
      responseMimeType: 'application/json',
      responseSchema: {
        type: 'OBJECT',
        properties: {
          foodName: { type: 'STRING' },
          calories: { type: 'INTEGER' },
          isGood: { type: 'STRING', enum: ['YES', 'NO', 'CAUTION'] },
          review: { type: 'STRING' }
        },
        required: ['foodName', 'calories', 'isGood', 'review']
      }
    }
  };

  const key = process.env.GEMINI_API_KEY;
  if (!key) {
    return {
      foodName: "Estimated Meal",
      calories: 420,
      isGood: "CAUTION",
      review: "Gemini API key is not configured on the server. Please maintain a balanced intake of whole foods, fresh vegetables, and warm teas. Avoid excessive processed fast food during your cycle! 🌸"
    };
  }

  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent?key=${key}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    }
  );

  if (!response.ok) {
    // Retry with gemini-1.5-flash
    const fallbackResponse = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${key}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      }
    );
    if (!fallbackResponse.ok) {
      throw new Error(`Gemini API error: ${fallbackResponse.status}`);
    }
    const data = await fallbackResponse.json();
    if (!data.candidates || data.candidates.length === 0 || !data.candidates[0].content || !data.candidates[0].content.parts || data.candidates[0].content.parts.length === 0) {
      throw new Error('Gemini API returned an empty response');
    }
    return parseGeminiJson(data.candidates[0].content.parts[0].text);
  }

  const data = await response.json();
  if (!data.candidates || data.candidates.length === 0 || !data.candidates[0].content || !data.candidates[0].content.parts || data.candidates[0].content.parts.length === 0) {
    throw new Error('Gemini API returned an empty response');
  }
  return parseGeminiJson(data.candidates[0].content.parts[0].text);
}

// POST /api/diet/analyze
router.post('/analyze', auth, async (req, res) => {
  try {
    const { image, condition, phase } = req.body;
    if (!image) {
      return res.status(400).json({ message: 'No food image data provided' });
    }

    const matches = image.match(/^data:([a-zA-Z0-9]+\/[a-zA-Z0-9-.+]+);base64,(.+)$/);
    let mimeType = 'image/jpeg';
    let base64Data = image;

    if (matches && matches.length === 3) {
      mimeType = matches[1];
      base64Data = matches[2];
    }

    const safeCondition = condition || req.user.condition || 'general';
    const safePhase = phase || 'follicular';

    const result = await analyzeFoodImage(base64Data, mimeType, safeCondition, safePhase);
    res.json(result);
  } catch (err) {
    console.error('Diet scan error:', err.message);
    res.status(500).json({ message: 'Failed to analyze food image', error: err.message });
  }
});

module.exports = router;
