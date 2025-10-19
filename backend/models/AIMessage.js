const mongoose = require('mongoose');

const aiMessageSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', index: true, required: true },
    role: { type: String, enum: ['system', 'user', 'assistant'], required: true },
    content: { type: String, required: true },
    source: { type: String, enum: ['manual', 'report', 'vital', 'system'], default: 'manual' },
    chatId: { type: String, default: 'manual:global', index: true },
    title: { type: String, default: '' },
    refType: { type: String, enum: ['report', 'vital', null], default: null },
    refId: { type: String, default: null },
    createdAt: { type: Date, default: Date.now }
  },
  { collection: 'ai_messages' }
);

module.exports = mongoose.model('AIMessage', aiMessageSchema);
