const User = require('../models/User');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

// ĐĂNG KÝ
exports.register = async (req, res) => {
  try {
    const { fullName, email, password } = req.body;

    // 1. Kiểm tra tài khoản tồn tại chưa
    let user = await User.findOne({ email });
    if (user) return res.status(400).json({ message: 'Email này đã được đăng ký!' });

    // 2. Mã hóa mật khẩu
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // 3. Lưu user mới
    user = new User({ fullName, email, password: hashedPassword });
    await user.save();

    res.status(201).json({ message: 'Đăng ký tài khoản thành công!' });
  } catch (error) {
    res.status(500).json({ message: 'Lỗi server!', error: error.message });
  }
};

// ĐĂNG NHẬP
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // 1. Kiểm tra email có đúng không
    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ message: 'Tài khoản hoặc mật khẩu không chính xác!' });

    // 2. Kiểm tra mật khẩu
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(400).json({ message: 'Tài khoản hoặc mật khẩu không chính xác!' });

    // 3. Tạo mã token JWT để gửi về cho Frontend lưu giữ
    const token = jwt.sign(
      { userId: user._id, fullName: user.fullName },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.status(200).json({
      message: 'Đăng nhập thành công!',
      token,
      user: {
        fullName: user.fullName,
        email: user.email,
        isPremium: user.isPremium,
        avatar: user.avatar,
        bio: user.bio
      }
    });
  } catch (error) {
    res.status(500).json({ message: 'Lỗi server!' });
  }
};

// LẤY THÔNG TIN PROFILE (yêu cầu đăng nhập)
exports.getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user.userId).select('-password');
    if (!user) return res.status(404).json({ message: 'Không tìm thấy người dùng!' });

    res.status(200).json({
      fullName: user.fullName,
      email: user.email,
      isPremium: user.isPremium,
      avatar: user.avatar,
      bio: user.bio,
      createdAt: user.createdAt
    });
  } catch (error) {
    res.status(500).json({ message: 'Lỗi server!', error: error.message });
  }
};

// CẬP NHẬT THÔNG TIN HỒ SƠ (yêu cầu đăng nhập)
exports.updateProfile = async (req, res) => {
  try {
    const { fullName, bio } = req.body;

    if (!fullName || fullName.trim() === '') {
      return res.status(400).json({ message: 'Họ và tên không được để trống!' });
    }

    const updatedUser = await User.findByIdAndUpdate(
      req.user.userId,
      { fullName: fullName.trim(), bio: bio?.trim() || '' },
      { new: true, select: '-password' }
    );

    if (!updatedUser) return res.status(404).json({ message: 'Không tìm thấy người dùng!' });

    res.status(200).json({
      message: 'Cập nhật hồ sơ thành công!',
      user: {
        fullName: updatedUser.fullName,
        email: updatedUser.email,
        isPremium: updatedUser.isPremium,
        avatar: updatedUser.avatar,
        bio: updatedUser.bio
      }
    });
  } catch (error) {
    res.status(500).json({ message: 'Lỗi server!', error: error.message });
  }
};

// THAY ĐỔI ẢNH ĐẠI DIỆN (yêu cầu đăng nhập)
exports.changeAvatar = async (req, res) => {
  try {
    const { avatar } = req.body;

    if (!avatar) {
      return res.status(400).json({ message: 'Dữ liệu ảnh không hợp lệ!' });
    }

    // Kiểm tra kích thước: base64 ~1.37x so với file gốc, giới hạn ~2MB file gốc
    const sizeInBytes = Buffer.byteLength(avatar, 'utf8');
    if (sizeInBytes > 3 * 1024 * 1024) { // ~3MB base64 tương đương ~2MB file
      return res.status(400).json({ message: 'Ảnh quá lớn! Vui lòng chọn ảnh nhỏ hơn 2MB.' });
    }

    const updatedUser = await User.findByIdAndUpdate(
      req.user.userId,
      { avatar },
      { new: true, select: '-password' }
    );

    if (!updatedUser) return res.status(404).json({ message: 'Không tìm thấy người dùng!' });

    res.status(200).json({
      message: 'Cập nhật ảnh đại diện thành công!',
      user: {
        fullName: updatedUser.fullName,
        email: updatedUser.email,
        isPremium: updatedUser.isPremium,
        avatar: updatedUser.avatar,
        bio: updatedUser.bio
      }
    });
  } catch (error) {
    res.status(500).json({ message: 'Lỗi server!', error: error.message });
  }
};

// ĐỔI MẬT KHẨU (yêu cầu đăng nhập)
exports.changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;

    // 1. Validate đầu vào
    if (!currentPassword || !newPassword) {
      return res.status(400).json({ message: 'Vui lòng điền đầy đủ thông tin!' });
    }
    if (newPassword.length < 8) {
      return res.status(400).json({ message: 'Mật khẩu mới phải có ít nhất 8 ký tự!' });
    }
    if (currentPassword === newPassword) {
      return res.status(400).json({ message: 'Mật khẩu mới phải khác mật khẩu hiện tại!' });
    }

    // 2. Tìm user trong DB (cần lấy cả password hash)
    const user = await User.findById(req.user.userId);
    if (!user) return res.status(404).json({ message: 'Không tìm thấy người dùng!' });

    // 3. Xác minh mật khẩu hiện tại
    const isMatch = await bcrypt.compare(currentPassword, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: 'Mật khẩu hiện tại không chính xác!' });
    }

    // 4. Hash mật khẩu mới và lưu
    const salt = await bcrypt.genSalt(10);
    user.password = await bcrypt.hash(newPassword, salt);
    await user.save();

    res.status(200).json({ message: 'Đổi mật khẩu thành công!' });
  } catch (error) {
    res.status(500).json({ message: 'Lỗi server!', error: error.message });
  }
};