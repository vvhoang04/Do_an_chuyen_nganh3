import React, { useState } from 'react';
import { Mail, Lock, User, Eye, EyeOff, ArrowRight, GitBranch, Globe } from 'lucide-react';
import axios from 'axios';

// API Base URL - Thay đổi port này trùng với port Server Node.js của bạn
const API_URL = 'http://localhost:5000/api/auth';

const AuthInput = ({ label, type, placeholder, icon: Icon, value, onChange }) => {
  const [show, setShow] = useState(false);
  const isPassword = type === 'password';

  return (
    <div className="space-y-1.5 w-full">
      <label className="text-[11px] font-bold text-gray-400 uppercase tracking-widest ml-1">{label}</label>
      <div className="relative group">
        <div className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-blue-600 transition-colors">
          <Icon size={18} />
        </div>
        <input 
          type={isPassword ? (show ? 'text' : 'password') : type}
          placeholder={placeholder}
          value={value}
          onChange={onChange}
          required
          className="w-full pl-12 pr-12 py-3.5 bg-gray-50 border border-gray-100 rounded-2xl focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-100 outline-none transition-all text-sm"
        />
        {isPassword && (
          <button 
            type="button"
            onClick={() => setShow(!show)}
            className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
          >
            {show ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        )}
      </div>
    </div>
  );
};

const SocialButton = ({ icon: Icon, label, onClick }) => (
  <button 
    type="button"
    onClick={onClick}
    className="flex-1 flex items-center justify-center gap-2 py-3 border border-gray-200 rounded-2xl hover:bg-gray-50 hover:border-gray-300 transition-all active:scale-95"
  >
    <Icon size={20} />
    <span className="text-sm font-semibold text-gray-700">{label}</span>
  </button>
);

export const LoginPage = ({ onSwitch, onLogin }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const response = await axios.post(`${API_URL}/login`, { email, password });
      
      // Lưu token và thông tin user vào localStorage
      localStorage.setItem('token', response.data.token);
      localStorage.setItem('user', JSON.stringify(response.data.user));
      
      // Chuyển hướng vào ứng dụng chính
      onLogin();
    } catch (err) {
      setError(err.response?.data?.message || 'Đăng nhập thất bại. Vui lòng thử lại!');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[550px] flex flex-col justify-center animate-in fade-in zoom-in-95 duration-500">
      <div className="text-center mb-10">
        <h2 className="text-3xl font-extrabold text-blue-900 tracking-tight">Chào mừng trở lại!</h2>
        <p className="text-gray-500 mt-2 font-medium">Tiếp tục hành trình ngôn ngữ của bạn</p>
      </div>

      {error && (
        <div className="mb-4 p-3.5 bg-red-50 border border-red-100 text-red-600 rounded-xl text-sm font-medium">
          {error}
        </div>
      )}

      <form className="space-y-5" onSubmit={handleSubmit}>
        <AuthInput 
          label="Email Address" 
          type="email" 
          placeholder="name@company.com" 
          icon={Mail} 
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <div className="space-y-1">
          <AuthInput 
            label="Password" 
            type="password" 
            placeholder="••••••••" 
            icon={Lock} 
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <div className="text-right">
            <button type="button" className="text-xs font-bold text-blue-600 hover:underline">Quên mật khẩu?</button>
          </div>
        </div>

        <button 
          type="submit"
          disabled={loading}
          className="w-full py-4 bg-blue-900 text-white font-bold rounded-2xl hover:bg-black transition-all shadow-xl shadow-blue-100 flex items-center justify-center gap-2 group active:scale-[0.98] disabled:opacity-50 disabled:pointer-events-none"
        >
          {loading ? 'Đang xử lý...' : 'Đăng nhập'}
          {!loading && <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />}
        </button>

        <div className="relative py-4">
          <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-gray-100"></div></div>
          <div className="relative flex justify-center text-xs uppercase"><span className="bg-white px-2 text-gray-400 font-bold">Hoặc đăng nhập với</span></div>
        </div>

        <div className="flex gap-4">
          <SocialButton icon={Globe} label="Google" onClick={onLogin} />
          <SocialButton icon={GitBranch} label="Github" onClick={onLogin} />
        </div>

        <p className="text-center text-sm text-gray-500 mt-8">
          Chưa có tài khoản?{' '}
          <button type="button" onClick={onSwitch} className="font-bold text-blue-600 hover:underline">Đăng ký ngay</button>
        </p>
      </form>
    </div>
  );
};

export const RegisterPage = ({ onSwitch, onLogin }) => {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');

    try {
      await axios.post(`${API_URL}/register`, { fullName, email, password });
      setSuccess('Đăng ký thành công! Đang tự động đăng nhập...');
      
      // Tự động kích hoạt luồng đăng nhập ngay sau khi đăng ký thành công
      setTimeout(async () => {
        try {
          const logRes = await axios.post(`${API_URL}/login`, { email, password });
          localStorage.setItem('token', logRes.data.token);
          localStorage.setItem('user', JSON.stringify(logRes.data.user));
          onLogin();
        } catch (err) {
          onSwitch(); // Nếu tự động login lỗi, chuyển về màn hình Login để người dùng tự gõ lại
        }
      }, 1500);

    } catch (err) {
      setError(err.response?.data?.message || 'Đăng ký thất bại. Vui lòng thử lại!');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[550px] flex flex-col justify-center animate-in fade-in zoom-in-95 duration-500">
      <div className="text-center mb-10">
        <h2 className="text-3xl font-extrabold text-blue-900 tracking-tight">Tạo tài khoản</h2>
        <p className="text-gray-500 mt-2 font-medium">Bắt đầu dịch thuật chuyên nghiệp miễn phí</p>
      </div>

      {error && (
        <div className="mb-4 p-3.5 bg-red-50 border border-red-100 text-red-600 rounded-xl text-sm font-medium">
          {error}
        </div>
      )}

      {success && (
        <div className="mb-4 p-3.5 bg-green-50 border border-green-100 text-green-600 rounded-xl text-sm font-medium">
          {success}
        </div>
      )}

      <form className="space-y-4" onSubmit={handleSubmit}>
        <AuthInput 
          label="Full Name" 
          type="text" 
          placeholder="Alex Tran" 
          icon={User} 
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
        />
        <AuthInput 
          label="Email Address" 
          type="email" 
          placeholder="name@company.com" 
          icon={Mail} 
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <AuthInput 
          label="Password" 
          type="password" 
          placeholder="Tối thiểu 8 ký tự" 
          icon={Lock} 
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        
        <div className="flex items-start gap-3 py-2">
          <input type="checkbox" className="mt-1 w-4 h-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500 cursor-pointer" id="terms" required />
          <label htmlFor="terms" className="text-xs text-gray-500 leading-relaxed cursor-pointer">
            Tôi đồng ý với <span className="text-blue-600 font-bold underline">Điều khoản dịch vụ</span> và <span className="text-blue-600 font-bold underline">Chính sách bảo mật</span>.
          </label>
        </div>

        <button 
          type="submit"
          disabled={loading}
          className="w-full py-4 bg-blue-900 text-white font-bold rounded-2xl hover:bg-black transition-all shadow-xl shadow-blue-100 flex items-center justify-center gap-2 group active:scale-[0.98] disabled:opacity-50 disabled:pointer-events-none"
        >
          {loading ? 'Đang xử lý...' : 'Tạo tài khoản'}
          {!loading && <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />}
        </button>

        <p className="text-center text-sm text-gray-500 mt-8">
          Đã có tài khoản?{' '}
          <button type="button" onClick={onSwitch} className="font-bold text-blue-600 hover:underline">Đăng nhập</button>
        </p>
      </form>
    </div>
  );
};

export default function AuthLayout({ onLogin }) {
  // Mặc định ban đầu hiển thị trang đăng ký theo đúng yêu cầu của bạn
  const [isLogin, setIsLogin] = useState(false);

  return (
    <div className="min-h-screen bg-[#F8F9FC] flex items-center justify-center p-4 relative overflow-hidden">
      {/* Background Decor */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden z-0 pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-blue-100 rounded-full blur-[120px] opacity-50" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-indigo-100 rounded-full blur-[120px] opacity-50" />
      </div>

      <div className="w-full max-w-[1000px] bg-white rounded-[32px] shadow-2xl shadow-blue-100/50 flex overflow-hidden z-10 border border-white">
        {/* Left Side: Branding */}
        <div className="hidden lg:flex w-1/2 bg-blue-900 p-12 flex-col justify-between text-white relative">
          <div className="z-10">
            <h1 className="text-3xl font-bold tracking-tight">LinguistVN</h1>
            <p className="text-blue-300 text-[10px] font-bold uppercase tracking-[0.2em] mt-2">Precision Translation</p>
          </div>
          
          <div className="z-10">
            <blockquote className="text-2xl font-light leading-relaxed italic">
              "Phá bỏ rào cản ngôn ngữ chỉ với một nền tảng dịch thuật thông minh nhất."
            </blockquote>
            <div className="mt-6 flex items-center gap-4">
              <div className="w-12 h-1 bg-blue-400 rounded-full" />
              <span className="text-sm font-bold uppercase tracking-widest text-blue-200">The Future of AI</span>
            </div>
          </div>

          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-80 h-80 bg-blue-800 rounded-full blur-3xl opacity-50" />
        </div>

        {/* Right Side: Form */}
        <div className="w-full lg:w-1/2 p-8 md:p-12 bg-white">
          {isLogin ? (
            <LoginPage onSwitch={() => setIsLogin(false)} onLogin={onLogin} />
          ) : (
            <RegisterPage onSwitch={() => setIsLogin(true)} onLogin={onLogin} />
          )}
        </div>
      </div>
    </div>
  );
}