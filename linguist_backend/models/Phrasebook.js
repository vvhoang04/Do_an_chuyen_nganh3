const mongoose = require('mongoose');

const PhrasebookSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  category: { type: String, default: 'General' }, // Phân loại như Business, Travel...
  en: { type: String, required: true },
  vi: { type: String, required: true },
  note: { type: String, default: '' },            // Ghi chú y tế hoặc ngữ cảnh
  isStarred: { type: Boolean, default: true },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Phrasebook', PhrasebookSchema);