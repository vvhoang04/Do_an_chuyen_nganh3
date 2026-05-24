const mongoose = require('mongoose');

const HistorySchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }, // Liên kết với người dùng nào
  textIn: { type: String, required: true },       // Đoạn gốc (Ví dụ tiếng Anh)
  textOut: { type: String, required: true },      // Đoạn đã dịch (Ví dụ tiếng Việt)
  langFrom: { type: String, default: 'en' },
  langTo: { type: String, default: 'vi' },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('History', HistorySchema);