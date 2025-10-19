const express = require('express');
const auth = require('../middlewares/auth');
const Report = require('../models/Report');
const Vital = require('../models/Vital');
const AIMessage = require('../models/AIMessage');

const router = express.Router();
const https = require('https');

const OPENROUTER_API_KEY = process.env.OPENROUTER_API_KEY || '';
const OPENROUTER_MODEL = process.env.OPENROUTER_MODEL || 'google/gemini-2.5-pro';
const GOOGLE_GEMINI_API_KEY = process.env.GOOGLE_GEMINI_API_KEY || '';
const GOOGLE_GEMINI_MODEL = process.env.GOOGLE_GEMINI_MODEL || 'gemini-2.5-pro';

function normalizeForGemini(messages) {
  // Gemini generateContent expects contents with roles 'user' or 'model'.
  // We'll fold any 'system' messages into the first user message as a preface.
  const contents = [];
  let systemText = '';
  for (const m of messages) {
    if (!m || !m.role || !m.content) continue;
    if (m.role === 'system') {
      systemText += (systemText ? '\n' : '') + m.content;
    } else if (m.role === 'user' || m.role === 'assistant') {
      const role = m.role === 'assistant' ? 'model' : 'user';
      contents.push({ role, parts: [{ text: m.content }] });
    }
  }
  if (systemText) {
    // Prepend a system preface as a user message
    contents.unshift({ role: 'user', parts: [{ text: `SYSTEM INSTRUCTION:\n${systemText}` }] });
  }
  if (contents.length === 0) {
    contents.push({ role: 'user', parts: [{ text: 'Provide an overview and practical next steps.' }] });
  }
  return contents;
}

async function callGemini(messages) {
  if (!GOOGLE_GEMINI_API_KEY) throw new Error('Missing GOOGLE_GEMINI_API_KEY');
  const contents = normalizeForGemini(messages);
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(GOOGLE_GEMINI_MODEL)}:generateContent?key=${encodeURIComponent(GOOGLE_GEMINI_API_KEY)}`;
  const body = JSON.stringify({ contents });
  return await new Promise((resolve, reject) => {
    const url = new URL(endpoint);
    const options = {
      method: 'POST',
      hostname: url.hostname,
      path: url.pathname + url.search,
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(body)
      }
    };
    const req = https.request(options, (resp) => {
      let raw = '';
      resp.on('data', (c) => raw += c);
      resp.on('end', () => {
        if (resp.statusCode < 200 || resp.statusCode >= 300) {
          return reject(new Error(`Gemini error: ${resp.statusCode} ${raw}`));
        }
        try {
          const data = JSON.parse(raw);
          const text = data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
          resolve(typeof text === 'string' ? text : JSON.stringify(text));
        } catch (e) {
          reject(e);
        }
      });
    });
    req.on('error', reject);
    req.write(body);
    req.end();
  });
}

function callOpenRouter(messages) {
  return new Promise((resolve, reject) => {
    if (!OPENROUTER_API_KEY) {
      return reject(new Error('Missing OPENROUTER_API_KEY in backend .env'));
    }
    const body = JSON.stringify({ model: OPENROUTER_MODEL, messages });
    const req = https.request('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${OPENROUTER_API_KEY}`,
        'Content-Length': Buffer.byteLength(body),
        'HTTP-Referer': 'http://localhost:5173',
        'X-Title': 'Health App'
      }
    }, (resp) => {
      let raw = '';
      resp.on('data', (chunk) => { raw += chunk; });
      resp.on('end', () => {
        if (resp.statusCode < 200 || resp.statusCode >= 300) {
          return reject(new Error(`OpenRouter error: ${resp.statusCode} ${raw}`));
        }
        try {
          const data = JSON.parse(raw);
          const text = data?.choices?.[0]?.message?.content || '';
          resolve(typeof text === 'string' ? text : JSON.stringify(text));
        } catch (e) {
          reject(e);
        }
      });
    });
    req.on('error', reject);
    req.write(body);
    req.end();
  });
}

async function callAI(messages) {
  // Prefer direct Google Gemini when key is present; otherwise use OpenRouter.
  if (GOOGLE_GEMINI_API_KEY) {
    try { return await callGemini(messages); } catch (e) {
      if (OPENROUTER_API_KEY) return await callOpenRouter(messages);
      throw e;
    }
  }
  return await callOpenRouter(messages);
}

router.post('/overview', auth, async (req, res) => {
  try {
    const { kind, id } = req.body || {};
    if (!kind || !id) return res.status(400).json({ message: 'Invalid payload' });

    if (kind === 'report') {
      const doc = await Report.findOne({ _id: id, userId: req.userId });
      if (!doc) return res.status(404).json({ message: 'Report not found' });
      const textSummary = `Report Metadata\n` +
        `- Original Name: ${doc.originalName}\n` +
        `- File Type: ${doc.fileType}\n` +
        `- File Size: ${doc.fileSize} bytes\n` +
        `- Created At: ${doc.createdAt}\n` +
        (doc.reportType ? `- Report Type: ${doc.reportType}\n` : '') +
        (doc.medicalInstituteName ? `- Medical Institute: ${doc.medicalInstituteName}\n` : '') +
        (doc.description ? `- Description: ${doc.description}\n` : '');

      const guidance = 'Task: Generate a clear, concise, non-diagnostic medical report overview with the following structure.\n\n1) Bilingual Summary (English + Roman Urdu): Provide a short summary of the report in both English and Roman Urdu.\n2) Abnormal Values: Highlight any abnormal values (e.g., WBC high, Hb low) with a brief explanation.\n3) Questions to Ask Doctor: List 3–5 specific questions the patient can ask their doctor.\n4) Diet Guidance: Suggest foods to avoid and better foods to eat in this scenario.\n5) Home Remedies: Provide safe, general home remedies where applicable.\n6) Safety Note: Add a friendly note at the end: "Always consult your doctor before making any decision."\n\nAvoid definitive diagnoses. Keep it practical and easy to follow.';
      const content = [
        { role: 'system', content: guidance },
        { role: 'user', content: textSummary + (doc.cloudUrl ? `\nPublic File URL: ${doc.cloudUrl}` : '') + (doc.filePath ? `\nLocal File Path: ${doc.filePath}` : '') }
      ];
      const overview = await callAI(content);
      const chatId = `report:${id}`;
      const title = doc.originalName || 'Report Overview';
      try {
        await AIMessage.create({ userId: req.userId, role: 'user', content: content[1].content, source: 'report', refType: 'report', refId: id, chatId, title });
        await AIMessage.create({ userId: req.userId, role: 'assistant', content: overview, source: 'report', refType: 'report', refId: id, chatId, title });
      } catch {}
      return res.json({ overview });
    }

    if (kind === 'vital') {
      const v = await Vital.findOne({ _id: id, userId: req.userId });
      if (!v) return res.status(404).json({ message: 'Vital not found' });
      const textSummary = `Vitals Reading\n` +
        `- Recorded At: ${v.createdAt}\n` +
        (v.systolicBp != null || v.diastolicBp != null ? `- BP: ${v.systolicBp ?? '--'} / ${v.diastolicBp ?? '--'}\n` : '') +
        (v.bloodSugarLevel != null ? `- Blood Sugar: ${v.bloodSugarLevel} mg/dL\n` : '') +
        (v.bloodSugarCondition ? `- Condition: ${v.bloodSugarCondition}\n` : '') +
        (v.weight != null ? `- Weight: ${v.weight} kg\n` : '') +
        (v.height != null ? `- Height: ${v.height} ft\n` : '') +
        (v.heartRate != null ? `- Heart Rate: ${v.heartRate} bpm\n` : '') +
        (v.oxygenRate != null ? `- Oxygen Rate: ${v.oxygenRate}%\n` : '') +
        (v.feeling ? `- Feeling: ${v.feeling}\n` : '') +
        (v.description ? `- Description: ${v.description}\n` : '');

      const guidanceV = 'Task: Analyze vital signs and produce a non-diagnostic response with the following structure.\n\n1) Bilingual Summary (English + Roman Urdu): Short overview of the vitals in both English and Roman Urdu.\n2) Abnormal Values: Highlight abnormal values (e.g., BP high, Heart Rate low) with a short explanation.\n3) Questions to Ask Doctor: 3–5 specific questions for the next appointment.\n4) Diet Guidance: Foods to avoid and better foods to eat for this situation.\n5) Home Remedies: Safe, general remedies (hydration, rest, etc.).\n6) Safety Note: End with: "Always consult your doctor before making any decision."\n\nAvoid giving diagnoses. Be practical and concise.';
      const content = [
        { role: 'system', content: guidanceV },
        { role: 'user', content: textSummary }
      ];
      const overview = await callAI(content);
      const chatId = `vital:${id}`;
      const title = `Vitals ${new Date(v.createdAt).toLocaleString()}`;
      try {
        await AIMessage.create({ userId: req.userId, role: 'user', content: content[1].content, source: 'vital', refType: 'vital', refId: id, chatId, title });
        await AIMessage.create({ userId: req.userId, role: 'assistant', content: overview, source: 'vital', refType: 'vital', refId: id, chatId, title });
      } catch {}
      return res.json({ overview });
    }

    return res.status(400).json({ message: 'Unsupported kind' });
  } catch (err) {
    return res.status(500).json({ message: 'Server error', detail: err?.message || String(err) });
  }
});

router.get('/history', auth, async (req, res) => {
  try {
    const items = await AIMessage.find({ userId: req.userId }).sort({ createdAt: 1 });
    const messages = items.map(m => ({
      id: m._id.toString(),
      role: m.role,
      content: m.content,
      source: m.source || 'manual',
      refType: m.refType || null,
      refId: m.refId || null,
      chatId: m.chatId || 'manual:global',
      title: m.title || '',
      createdAt: m.createdAt
    }));
    return res.json({ messages });
  } catch (err) {
    return res.status(500).json({ message: 'Server error' });
  }
});

router.post('/ask', auth, async (req, res) => {
  try {
    const b = req.body || {};
    const userText = typeof b.content === 'string' ? b.content.trim() : '';
    if (!userText) return res.status(400).json({ message: 'Empty content' });
    const chatId = typeof b.chatId === 'string' && b.chatId.trim() ? b.chatId.trim() : 'manual:global';

    const prior = await AIMessage.find({ userId: req.userId, chatId }).sort({ createdAt: 1 });
    // Determine a title for this chat: keep existing, else for manual chats use first user prompt.
    let title = '';
    const existingWithTitle = prior.find(m => m.title && m.title.trim());
    if (existingWithTitle) {
      title = existingWithTitle.title;
    } else if (chatId.startsWith('manual') && prior.length === 0 && userText) {
      title = userText.length > 50 ? userText.slice(0, 50) + '...' : userText;
    } else {
      title = '';
    }
    const convo = [
      { role: 'system', content: 'You are a helpful medical assistant. Provide concise, non-diagnostic guidance. Never claim to diagnose. Always suggest practical next steps and when to seek professional care.' }
    ];
    for (const m of prior) {
      if (m.role === 'user' || m.role === 'assistant') {
        convo.push({ role: m.role, content: m.content });
      }
    }
    convo.push({ role: 'user', content: userText });

    const reply = await callAI(convo);
    try {
      await AIMessage.create({ userId: req.userId, role: 'user', content: userText, source: 'manual', chatId, title });
      await AIMessage.create({ userId: req.userId, role: 'assistant', content: reply, source: 'system', chatId, title });
    } catch {}
    return res.json({ reply });
  } catch (err) {
    return res.status(500).json({ message: 'Server error', detail: err?.message || String(err) });
  }
});

module.exports = router;
