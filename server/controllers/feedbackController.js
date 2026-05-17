const { dbConnected } = require('../config/db');
const { memMessages } = require('./chatController');

let Message;
try { Message = require('../models/Message'); } catch (_) {}

const submitFeedback = async (req, res) => {
  try {
    const { messageId, feedback } = req.body;
    if (!messageId || !['yes', 'no'].includes(feedback))
      return res.status(400).json({ error: 'messageId and feedback (yes|no) are required' });

    if (dbConnected()) {
      const msg = await Message.findByIdAndUpdate(
        messageId,
        { 'evaluation.feedbackGiven': feedback },
        { new: true }
      );
      if (!msg) return res.status(404).json({ error: 'Message not found' });
      return res.json({ success: true, feedback });
    }

    const msg = memMessages.get(messageId);
    if (!msg) return res.status(404).json({ error: 'Message not found' });
    if (msg.evaluation) msg.evaluation.feedbackGiven = feedback;
    res.json({ success: true, feedback });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

module.exports = { submitFeedback };
