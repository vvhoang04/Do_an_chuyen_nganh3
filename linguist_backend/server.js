const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config(); 

const app = express();

// ==========================================
// CẤU HÌNH MIDDLEWARE
// ==========================================
app.use(cors({
  origin: '*', 
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

app.use(express.json({ limit: '5mb' }));
app.use(express.urlencoded({ extended: true, limit: '5mb' }));

// ==========================================
// KẾT NỐI DATABASE (MONGODB)
// ==========================================
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:2017/linguistvn';

mongoose.connect(MONGODB_URI)
  .then(() => console.log('🌿 Đã kết nối thành công tới cơ sở dữ liệu MongoDB (LinguistVN)'))
  .catch((err) => {
    console.error('❌ Lỗi kết nối MongoDB:', err.message);
    process.exit(1); 
  });

// ==========================================
// TÍCH HỢP ROUTING ( ĐỊNH TUYẾN API )
// ==========================================

// Import các Controllers và Middleware
const authController = require('./controllers/authController');
const historyController = require('./controllers/historyController');
const authMiddleware = require('./middleware/auth'); // Vòng bảo vệ trung gian vừa tạo
const phrasebookController = require('./controllers/phrasebookController');

// 1. Các Route công khai công cộng (Ai cũng truy cập được để tạo tài khoản/đăng nhập)
app.post('/api/auth/register', authController.register);
app.post('/api/auth/login', authController.login);

// 2. Các Route bảo mật (BẮT BUỘC phải chèn authMiddleware vào giữa)
// Chỉ những ai đã đăng nhập và gửi kèm token hợp lệ mới được đi qua chốt chặn này
app.get('/api/auth/me', authMiddleware, authController.getProfile);
app.put('/api/auth/update-profile', authMiddleware, authController.updateProfile);
app.put('/api/auth/change-avatar', authMiddleware, authController.changeAvatar);
app.put('/api/auth/change-password', authMiddleware, authController.changePassword);

app.post('/api/history/save', authMiddleware, historyController.saveHistory);
app.get('/api/history/all', authMiddleware, historyController.getHistory);
app.delete('/api/history/clear', authMiddleware, historyController.clearHistory);
app.delete('/api/history/delete/:id', authMiddleware, historyController.deleteHistoryItem);

app.post('/api/phrasebook/toggle', authMiddleware, phrasebookController.addToPhrasebook);
app.get('/api/phrasebook/all', authMiddleware, phrasebookController.getPhrasebook);
app.delete('/api/phrasebook/delete/:id', authMiddleware, phrasebookController.deleteFromPhrasebook);


// Route kiểm tra trạng thái hoạt động của Server (Health Check)
app.get('/', (req, res) => {
  res.status(200).json({ 
    status: 'success', 
    message: 'LinguistVN Backend API đang hoạt động bình thường!' 
  });
});

// Middleware xử lý lỗi tập trung
app.use((err, req, res, next) => {
  console.error('💥 Lỗi hệ thống:', err.stack);
  res.status(500).json({ 
    message: 'Đã xảy ra lỗi nội bộ trên server!', 
    error: process.env.NODE_ENV === 'development' ? err.message : {} 
  });
});

// ==========================================
// KHỞI CHẠY SERVER
// ==========================================
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Server LinguistVN đang chạy mượt mà tại endpoint: http://localhost:${PORT}`);
});