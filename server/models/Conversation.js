const mongoose = require('mongoose');

const conversationSchema = new mongoose.Schema({
  title: { type: String, required: true, default: 'New conversation' },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
});

conversationSchema.pre('save', function (next) {
  this.updatedAt = new Date();
  next();
});

module.exports = mongoose.model('Conversation', conversationSchema);
