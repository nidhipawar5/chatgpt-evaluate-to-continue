const { dbConnected } = require('../config/db');
const ai = require('../services/aiService');

// ─── In-memory store (used when MongoDB is unavailable) ──────────────────────
const memConversations = new Map(); // id → { _id, title, createdAt, updatedAt }
const memMessages = new Map();      // id → { _id, conversationId, role, content, evaluation, createdAt }

function uid() {
  return Math.random().toString(36).slice(2, 12) + Date.now().toString(36);
}

// ─── Try to load Mongoose models (may not be available) ──────────────────────
let Conversation, Message;
try {
  Conversation = require('../models/Conversation');
  Message = require('../models/Message');
} catch (_) { /* models unavailable without mongoose */ }

// ─── Helpers ──────────────────────────────────────────────────────────────────

async function findOrCreateConversation(conversationId, title) {
  if (dbConnected()) {
    if (conversationId) {
      const conv = await Conversation.findById(conversationId);
      if (!conv) throw Object.assign(new Error('Conversation not found'), { status: 404 });
      return { conversation: conv, isNew: false };
    }
    const truncated = title.length > 60 ? title.slice(0, 57) + '...' : title;
    const conv = await Conversation.create({ title: truncated });
    return { conversation: conv, isNew: true };
  }

  // In-memory path
  if (conversationId) {
    const conv = memConversations.get(conversationId);
    if (!conv) throw Object.assign(new Error('Conversation not found'), { status: 404 });
    return { conversation: conv, isNew: false };
  }
  const id = uid();
  const truncated = title.length > 60 ? title.slice(0, 57) + '...' : title;
  const conv = { _id: id, title: truncated, createdAt: new Date(), updatedAt: new Date() };
  memConversations.set(id, conv);
  return { conversation: conv, isNew: true };
}

async function saveMessage(data) {
  if (dbConnected()) {
    return Message.create(data);
  }
  const id = uid();
  const msg = { _id: id, createdAt: new Date(), ...data };
  memMessages.set(id, msg);
  return msg;
}

async function getHistory(conversationId, excludeId) {
  if (dbConnected()) {
    return Message.find({
      conversationId,
      ...(excludeId ? { _id: { $ne: excludeId } } : {}),
    }).sort({ createdAt: 1 }).lean();
  }
  return [...memMessages.values()]
    .filter((m) => m.conversationId === conversationId && m._id !== excludeId)
    .sort((a, b) => a.createdAt - b.createdAt);
}

async function findMessage(id) {
  if (dbConnected()) {
    return Message.findById(id);
  }
  return memMessages.get(id) || null;
}

async function updateMessage(id, patch) {
  if (dbConnected()) {
    return Message.findByIdAndUpdate(id, patch, { new: true });
  }
  const msg = memMessages.get(id);
  if (!msg) return null;
  Object.assign(msg, patch);
  return msg;
}

async function touchConversation(id) {
  if (dbConnected()) {
    return Conversation.findByIdAndUpdate(id, { updatedAt: new Date() });
  }
  const conv = memConversations.get(id);
  if (conv) conv.updatedAt = new Date();
}

// ─── Controllers ──────────────────────────────────────────────────────────────

const sendMessage = async (req, res) => {
  try {
    const { conversationId, content } = req.body;
    if (!content?.trim()) return res.status(400).json({ error: 'Message content is required' });

    const { conversation, isNew } = await findOrCreateConversation(
      conversationId,
      content.trim()
    );

    const userMessage = await saveMessage({
      conversationId: conversation._id,
      role: 'user',
      content: content.trim(),
    });

    const prior = await getHistory(conversation._id, userMessage._id);
    const history = [
      ...prior.map((m) => ({ role: m.role, content: m.content })),
      { role: 'user', content: content.trim() },
    ];

    const mainResponse = await ai.generateMainResponse(history);
    const evaluation = await ai.generateEvaluation(content.trim(), mainResponse);

    const assistantMessage = await saveMessage({
      conversationId: conversation._id,
      role: 'assistant',
      content: mainResponse,
      evaluation,
    });

    await touchConversation(conversation._id);

    res.json({
      conversation: { _id: conversation._id, title: conversation.title, isNew },
      userMessage: {
        _id: userMessage._id,
        role: 'user',
        content: userMessage.content,
        createdAt: userMessage.createdAt,
      },
      assistantMessage: {
        _id: assistantMessage._id,
        role: 'assistant',
        content: assistantMessage.content,
        evaluation: assistantMessage.evaluation,
        createdAt: assistantMessage.createdAt,
      },
    });
  } catch (err) {
    console.error('sendMessage error:', err);
    res.status(err.status || 500).json({ error: err.message || 'Failed to process message' });
  }
};

const handleFollowUp = async (req, res) => {
  try {
    const { messageId, selectedOption } = req.body;
    if (!messageId || !selectedOption)
      return res.status(400).json({ error: 'messageId and selectedOption required' });

    const assistantMsg = await findMessage(messageId);
    if (!assistantMsg) return res.status(404).json({ error: 'Message not found' });
    if (!assistantMsg.evaluation)
      return res.status(400).json({ error: 'No evaluation on this message' });

    await updateMessage(messageId, { 'evaluation.selectedOption': selectedOption });

    const allMessages = await getHistory(assistantMsg.conversationId, null);
    const history = allMessages.map((m) => ({ role: m.role, content: m.content }));

    const followUpContent = await ai.generateFollowUpResponse(
      history,
      selectedOption,
      assistantMsg.evaluation.followUpQuestion
    );

    const userFollowUp = await saveMessage({
      conversationId: assistantMsg.conversationId,
      role: 'user',
      content: selectedOption,
      isFollowUpResponse: true,
    });

    const followUpEval = await ai.generateEvaluation(selectedOption, followUpContent);

    const assistantFollowUp = await saveMessage({
      conversationId: assistantMsg.conversationId,
      role: 'assistant',
      content: followUpContent,
      evaluation: followUpEval,
      isFollowUpResponse: true,
    });

    await touchConversation(assistantMsg.conversationId);

    res.json({
      userMessage: {
        _id: userFollowUp._id,
        role: 'user',
        content: userFollowUp.content,
        createdAt: userFollowUp.createdAt,
        isFollowUpResponse: true,
      },
      assistantMessage: {
        _id: assistantFollowUp._id,
        role: 'assistant',
        content: assistantFollowUp.content,
        evaluation: assistantFollowUp.evaluation,
        createdAt: assistantFollowUp.createdAt,
      },
    });
  } catch (err) {
    console.error('handleFollowUp error:', err);
    res.status(err.status || 500).json({ error: err.message || 'Failed to process follow-up' });
  }
};

module.exports = { sendMessage, handleFollowUp, memConversations, memMessages };
