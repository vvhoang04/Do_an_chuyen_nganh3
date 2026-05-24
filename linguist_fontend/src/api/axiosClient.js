// File này giúp bạn quản lý cấu hình Axios tập trung, tự động bốc mã token từ localStorage ra để nhét vào Headers trước khi gửi request lên Backend.
import axios from 'axios';

const axiosClient = axios.create({
  baseURL: 'http://localhost:5000/api', // Đường dẫn gốc tới Backend Node.js
  headers: {
    'Content-Type': 'application/json',
  },
});

// Sử dụng Interceptor để tự động đính kèm Token vào TẤT CẢ request nếu có
axiosClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

export default axiosClient;