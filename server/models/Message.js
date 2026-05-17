const mongoose = require('mongoose');

const evaluationSchema = new mongoose.Schema({
  evaluationSentence: String,
  dimension: {
    type: String,
    enum: ['correctness', 'completeness', 'reasoning', 'usefulness', 'uncertainty'],
  },
  assumed: String,
  leftOut: String,
  lessSure: String,
  followUpQuestion: String,
  options: [String],
  feedbackGiven: { type: String, enum: ['yes', 'no', null], default: null },
  selectedOption: { type: String, default: null },
}, { _id: false });

const messageSchema = new mongoose.Schema({
  conversationId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Conversation',
    required: true,
  },
  role: { type: String, enum: ['user', 'assistant'], required: true },
  content: { type: String, required: true },
  evaluation: { type: evaluationSchema, default: null },
  isFollowUpResponse: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model('Message', messageSchema);
