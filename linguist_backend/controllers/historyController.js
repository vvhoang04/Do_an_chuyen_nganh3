const History = require('../models/History');

// 1. LƯU LỊCH SỬ DỊCH THUẬT (Mỗi khi user bấm nút Dịch thành công)
// để quản lý các hành động Thêm/Xem lịch sử dịch thuật dựa trên ID của từng cá nhân.
exports.saveHistory = async (req, res) => {
  try {
    const { textIn, textOut, langFrom, langTo } = req.body;

    // req.user.userId được bóc tách từ middleware/auth.js ở Bước 2
    const newHistory = new History({
      userId: req.user.userId, // Dán nhãn ID của chính người dùng này vào bản ghi
      textIn,
      textOut,
      langFrom,
      langTo
    });

    await newHistory.save();
    res.status(201).json({ message: 'Đã lưu bài dịch vào lịch sử của bạn!' });
  } catch (error) {
    res.status(500).json({ message: 'Lỗi server khi lưu lịch sử!', error: error.message });
  }
};

// 2. LẤY LỊCH SỬ DỊCH THUẬT (Chỉ hiển thị bài dịch của chính user đó)
exports.getHistory = async (req, res) => {
  try {
    // Dùng lệnh .find với điều kiện { userId: req.user.userId } 
    // để lọc sạch sẽ lịch sử của người khác, chỉ lấy của mình
    const userHistory = await History.find({ userId: req.user.userId }).sort({ createdAt: -1 }); // sort -1 để cái mới nhất lên đầu
    
    res.status(200).json(userHistory);
  } catch (error) {
    res.status(500).json({ message: 'Lỗi server khi lấy danh sách lịch sử!' });
  }
};

// 3. XÓA TOÀN BỘ LỊCH SỬ DỊCH THUẬT
exports.clearHistory = async (req, res) => {
  try {
    // Xóa tất cả các bản ghi có userId trùng với người dùng hiện tại
    await History.deleteMany({ userId: req.user.userId });
    res.status(200).json({ message: 'Đã xóa toàn bộ lịch sử dịch thuật!' });
  } catch (error) {
    res.status(500).json({ message: 'Lỗi server khi xóa lịch sử!' });
  }
};

// 4. XÓA MỘT BẢN GHI LỊCH SỬ CỤ THỂ
exports.deleteHistoryItem = async (req, res) => {
  try {
    const { id } = req.params;
    const deletedHistory = await History.findOneAndDelete({ _id: id, userId: req.user.userId });
    
    if (!deletedHistory) {
      return res.status(404).json({ message: 'Không tìm thấy bản dịch hoặc bạn không có quyền xóa!' });
    }
    
    res.status(200).json({ message: 'Đã xóa bản dịch thành công!' });
  } catch (error) {
    res.status(500).json({ message: 'Lỗi server khi xóa bản dịch!' });
  }
};