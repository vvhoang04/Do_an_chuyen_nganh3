const mongoose = require('mongoose');

const PhrasebookSchema = new mongoose.Schema({
  userId:       { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  category:     { type: String, default: 'General' },
  en:           { type: String, required: true },   // Từ / cụm từ tiếng Anh
  vi:           { type: String, required: true },   // Nghĩa tiếng Việt
  phonetic:     { type: String, default: '' },      // Phiên âm IPA, vd: /həˈloʊ/
  partOfSpeech: { type: String, default: '' },      // noun, verb, adjective...
  note:         { type: String, default: '' },
  isStarred:    { type: Boolean, default: true },
  createdAt:    { type: Date, default: Date.now }
});

module.exports = mongoose.model('Phrasebook', PhrasebookSchema);