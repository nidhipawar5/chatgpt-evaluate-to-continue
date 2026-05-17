const { dbConnected } = require('../config/db');

let Conversation, Message;
try {
  Conversation = require('../models/Conversation');
  Message = require('../models/Message');
} catch (_) {}

// Re-use the in-memory stores from chatController via a shared module
const { memConversations, memMessages } = require('./chatController');

const getConversations = async (_req, res) => {
  try {
    if (dbConnected()) {
      const conversations = await Conversation.find().sort({ updatedAt: -1 }).lean();
      return res.json(conversations);
    }
    const list = [...memConversations.values()].sort(
      (a, b) => b.updatedAt - a.updatedAt
    );
    res.json(list);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const getConversation = async (req, res) => {
  try {
    if (dbConnected()) {
      const conversation = await Conversation.findById(req.params.id).lean();
      if (!conversation) return res.status(404).json({ error: 'Conversation not found' });
      const messages = await Message.find({ conversationId: req.params.id })
        .sort({ createdAt: 1 }).lean();
      return res.json({ conversation, messages });
    }
    const conversation = memConversations.get(req.params.id);
    if (!conversation) return res.status(404).json({ error: 'Conversation not found' });
    const messages = [...memMessages.values()]
      .filter((m) => m.conversationId === req.params.id)
      .sort((a, b) => a.createdAt - b.createdAt);
    res.json({ conversation, messages });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const deleteConversation = async (req, res) => {
  try {
    if (dbConnected()) {
      await Message.deleteMany({ conversationId: req.params.id });
      await Conversation.findByIdAndDelete(req.params.id);
      return res.json({ success: true });
    }
    for (const [k, m] of memMessages.entries()) {
      if (m.conversationId === req.params.id) memMessages.delete(k);
    }
    memConversations.delete(req.params.id);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

module.exports = { getConversations, getConversation, deleteConversation };
