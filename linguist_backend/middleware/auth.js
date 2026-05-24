const jwt = require('jsonwebtoken');

module.exports = function (req, res, next) {
  // 1. Lấy token từ header "Authorization" của request
  const token = req.header('Authorization')?.replace('Bearer ', '');

  // 2. Không có token -> chặn truy cập luôn
  if (!token) {
    return res.status(401).json({ message: 'Không tìm thấy Token. Quyền truy cập bị từ chối!' });
  }

  try {
    // 3. Giải mã token bằng chìa khóa bí mật JWT_SECRET trong file .env
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    // 4. Đính kèm thông tin user (trong đó có userId) vào request để các controller dùng
    req.user = decoded; 
    
    next(); // Hợp lệ, cho phép đi tiếp vào controller
  } catch (error) {
    res.status(401).json({ message: 'Mã token không hợp lệ hoặc đã hết hạn!' });
  }
};