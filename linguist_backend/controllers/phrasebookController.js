const Phrasebook = require('../models/Phrasebook');

// 1. THÊM HOẶC THAY ĐỔI TRẠNG THÁI TRONG KHO TỪ VỰNG
exports.addToPhrasebook = async (req, res) => {
  try {
    const { en, vi, category, note } = req.body;

    // Kiểm tra xem từ này đã được user này lưu trước đó chưa
    let phrase = await Phrasebook.findOne({ userId: req.user.userId, en: en });

    if (phrase) {
      // Nếu đã tồn tại thì xóa đi (tương ứng hành động click lại để bỏ bỏ gắn sao)
      await Phrasebook.findByIdAndDelete(phrase._id);
      return res.status(200).json({ message: 'Đã xóa khỏi kho từ vựng!', isStarred: false });
    }

    // Nếu chưa tồn tại thì tiến hành tạo mới
    const newPhrase = new Phrasebook({
      userId: req.user.userId, // Gắn nhãn ID người dùng đăng nhập
      en,
      vi,
      category: category || 'General',
      note: note || ''
    });

    await newPhrase.save();
    res.status(201).json({ message: 'Đã lưu vào kho từ vựng cá nhân!', isStarred: true });
  } catch (error) {
    res.status(500).json({ message: 'Lỗi server khi xử lý kho từ vựng!', error: error.message });
  }
};

// 2. LẤY TOÀN BỘ TỪ VỰNG ĐÃ LƯU CỦA USER ĐÓ
exports.getPhrasebook = async (req, res) => {
  try {
    // Chỉ lọc các từ vựng thuộc về userId đang đăng nhập
    const userPhrases = await Phrasebook.find({ userId: req.user.userId }).sort({ createdAt: -1 });
    res.status(200).json(userPhrases);
  } catch (error) {
    res.status(500).json({ message: 'Lỗi server khi lấy danh sách từ vựng!' });
  }
};

// 3. XÓA MỘT TỪ VỰNG THEO ID (Dùng cho nút xóa trong trang Phrasebook)
exports.deleteFromPhrasebook = async (req, res) => {
  try {
    const { id } = req.params;
    
    // Đảm bảo người xóa chính là chủ sở hữu của từ vựng đó
    const phrase = await Phrasebook.findOneAndDelete({ _id: id, userId: req.user.userId });
    
    if (!phrase) {
      return res.status(404).json({ message: 'Không tìm thấy từ vựng hoặc bạn không có quyền xóa!' });
    }

    res.status(200).json({ message: 'Xóa từ vựng thành công!' });
  } catch (error) {
    res.status(500).json({ message: 'Lỗi server khi xóa từ vựng!' });
  }
};