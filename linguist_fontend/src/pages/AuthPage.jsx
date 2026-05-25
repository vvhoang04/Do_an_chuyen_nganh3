import React, { useState } from 'react';
import { Mail, Lock, User, Eye, EyeOff, ArrowRight } from 'lucide-react';

const GoogleIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
    <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
    <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
    <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z" fill="#FBBC05"/>
    <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
  </svg>
);

const GithubIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" fill="currentColor">
    <path d="M12 0C5.374 0 0 5.373 0 12c0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23A11.509 11.509 0 0 1 12 5.803c1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576C20.566 21.797 24 17.3 24 12c0-6.627-5.373-12-12-12z"/>
  </svg>
);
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
    <Icon />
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
          <SocialButton icon={GoogleIcon} label="Google" onClick={onLogin} />
          <SocialButton icon={GithubIcon} label="Github" onClick={onLogin} />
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