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
      process.env.JWT_SECRET, // Thay bằng chuỗi bí mật bất kỳ
      { expiresIn: '7d' }   // Token có hạn trong 7 ngày
    );

    res.status(200).json({
      message: 'Đăng nhập thành công!',
      token,
      user: { fullName: user.fullName, email: user.email, isPremium: user.isPremium }
    });
  } catch (error) {
    res.status(500).json({ message: 'Lỗi server!' });
  }
};