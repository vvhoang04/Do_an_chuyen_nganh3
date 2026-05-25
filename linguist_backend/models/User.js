const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema({
  fullName: { type: String, required: true },
  email: { type: String, required: true, unique: true, lowercase: true },
  password: { type: String, required: true },
  isPremium: { type: Boolean, default: false },
  avatar: { type: String, default: '' },   // URL hoặc base64 string
  bio: { type: String, default: '' },       // Giới thiệu ngắn
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('User', UserSchema);