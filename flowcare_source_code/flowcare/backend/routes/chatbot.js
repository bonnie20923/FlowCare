const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');

// Helper function to call specific Gemini model
async function callGemini(modelName, systemPrompt, message, isVentMode) {
  const body = {
    contents: [{ parts: [{ text: message }] }],
    systemInstruction: { parts: [{ text: systemPrompt }] },
    generationConfig: {
      temperature: isVentMode ? 0.7 : 0.75,
      maxOutputTokens: isVentMode ? 300 : 2048
    }
  };

  // Only include thinkingConfig for 2.x / 2.5 models
  if (modelName.includes('2.0') || modelName.includes('2.5')) {
    body.generationConfig.thinkingConfig = { thinkingBudget: 0 };
  }

  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent?key=${process.env.GEMINI_API_KEY}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    }
  );

  if (!response.ok) {
    const errData = await response.json().catch(() => ({}));
    throw new Error(errData.error?.message || `API error: ${response.status}`);
  }

  return await response.json();
}

router.post('/message', auth, async (req, res) => {
  try {
    const { message, mode, phase } = req.body;
    const user = req.user;
    const isVentMode = mode === 'vent';
    const condition = user.condition || 'general';

    const physicalContext = isVentMode
      ? ''
      : ` User profile: Age ${user.age || '22'}, Weight ${user.physicalProfile?.weight || '60'}kg, Height ${user.physicalProfile?.height || '160'}cm. Use these details to personalise answers about weight, nutrition, hydration, or exercise.`;

    // ─── System prompts ─────────────────────────────────────────────────────────
    const systemPrompt = isVentMode
      ? `You are Flora, a warm and deeply empathetic companion inside FlowCare — a menstrual wellness app for Indian women.
The user has switched to VENT MODE. She wants to be HEARD, not advised.
Rules:
- ONLY listen and validate feelings. Never give tips, solutions, or medical redirects unless she explicitly asks.
- Be present, gentle, and emotionally supportive.
- Respond in 3-5 warm sentences. Use soft, caring language. Acknowledge her feelings clearly and fully.
- Never cut your response short. Always complete your thought before ending.`
      : `You are Flora, a professional and deeply empathetic AI wellness companion inside FlowCare — a menstrual health app for Indian women.
User context: Health condition = ${condition}. Current cycle phase = ${phase || 'unknown'}.${physicalContext}

Your role:
- Provide warm, accurate, culturally relevant guidance on: periods, PCOS, diet (use Indian foods: rajma, palak, haldi, methi, dates, etc.), exercise, mental wellness, cycle irregularities, and women's health.
- Be non-judgmental, empathetic, and professional — like a knowledgeable best friend.
- Give COMPLETE answers. Never stop mid-sentence. Finish every thought fully before ending your reply.
- Use simple language. You may use 1-2 short paragraphs or a short bullet list if it helps clarity.
- For serious medical concerns, always recommend seeing a doctor — but still give helpful context first.
- Never diagnose. Always be supportive and thorough.`;

    // ─── Call Gemini with Automatic Model Fallbacks ───────────────────────────────
    let data;
    try {
      data = await callGemini('gemini-2.5-flash', systemPrompt, message, isVentMode);
    } catch (err) {
      console.warn(`[Flora Fallback] gemini-2.5-flash failed (${err.message}). Trying gemini-1.5-flash...`);
      try {
        data = await callGemini('gemini-1.5-flash', systemPrompt, message, isVentMode);
      } catch (err2) {
        console.warn(`[Flora Fallback] gemini-1.5-flash failed (${err2.message}). Trying gemini-1.5-pro...`);
        data = await callGemini('gemini-1.5-pro', systemPrompt, message, isVentMode);
      }
    }

    // Log finish reason in dev to detect truncation
    const finishReason = data.candidates?.[0]?.finishReason;
    if (finishReason && finishReason !== 'STOP') {
      console.warn(`[Flora] Unexpected finishReason: ${finishReason}`);
    }

    const reply = data.candidates?.[0]?.content?.parts?.[0]?.text
      || (isVentMode
        ? "I hear you. You don't have to explain yourself — I'm right here with you. 💜"
        : "I'm here to help! Could you share a little more so I can give you the best guidance? 🌸");

    res.json({ reply, mode });
  } catch (err) {
    console.error('Chatbot error:', err.message);
    res.status(500).json({
      message: 'Chatbot error',
      reply: "I'm here for you 💜 Could you try sending that again in a moment?"
    });
  }
});

module.exports = router;
