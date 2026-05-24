import React from 'react';
import { 
  User, 
  Palette, 
  Volume2, 
  Cpu, 
  Camera, 
  Sun, 
  Moon, 
  Trash2, 
  Eye, 
  ChevronDown 
} from 'lucide-react';

const SettingsCard = ({ title, icon: Icon, children }) => (
  <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm flex flex-col h-full">
    <div className="flex items-center gap-2 mb-6 border-b border-gray-50 pb-4">
      <Icon className="text-blue-600" size={20} />
      <h3 className="font-bold text-gray-800 text-lg">{title}</h3>
    </div>
    {children}
  </div>
);

const SettingsPage = ({ onLogout }) => {
  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 max-w-6xl mx-auto">
      <header className="mb-8">
        <h2 className="text-4xl font-bold text-gray-900 tracking-tight">Cài đặt</h2>
        <p className="text-gray-500 mt-1 font-medium">Quản lý tài khoản, giao diện và tùy chọn dịch thuật của bạn.</p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        
        {/* Card: Tài khoản */}
        <SettingsCard title="Tài khoản" icon={User}>
          <div className="flex flex-col items-center text-center py-4">
            <div className="relative mb-4">
              <img 
                src="https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?q=80&w=200&h=200&auto=format&fit=crop" 
                alt="Profile" 
                className="w-24 h-24 rounded-full object-cover border-4 border-blue-50"
              />
              <button className="absolute bottom-0 right-0 p-1.5 bg-blue-700 text-white rounded-full border-2 border-white hover:bg-blue-800 transition-colors">
                <Camera size={14} />
              </button>
            </div>
            <h4 className="text-xl font-bold text-gray-800">Alex Tran</h4>
            <p className="text-gray-500 text-sm mb-8">alex.tran@example.com</p>
            
            <div className="w-full space-y-3">
              <button className="w-full py-2.5 bg-blue-50 text-blue-700 font-bold rounded-xl hover:bg-blue-100 transition-colors">
                Chỉnh sửa hồ sơ
              </button>
              <button onClick={onLogout} className="w-full py-2.5 bg-white text-red-500 font-bold border border-gray-100 rounded-xl hover:bg-red-50 transition-colors">
                Đăng xuất
              </button>
            </div>
          </div>
        </SettingsCard>

        {/* Cột giữa: Giao diện & Lưu trữ */}
        <div className="flex flex-col gap-6">
          <SettingsCard title="Giao diện" icon={Palette}>
            <div className="grid grid-cols-2 gap-4">
              <button className="flex flex-col items-center gap-3 p-4 rounded-xl border-2 border-blue-600 bg-blue-50/50">
                <div className="p-2 bg-white rounded-lg shadow-sm text-blue-600"><Sun size={24} /></div>
                <span className="font-bold text-sm text-blue-700">Sáng</span>
              </button>
              <button className="flex flex-col items-center gap-3 p-4 rounded-xl border-2 border-transparent bg-gray-50 hover:bg-gray-100 transition-all">
                <div className="p-2 bg-white rounded-lg shadow-sm text-gray-400"><Moon size={24} /></div>
                <span className="font-bold text-sm text-gray-500">Tối</span>
              </button>
            </div>
          </SettingsCard>

          <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h4 className="font-bold text-gray-800">Lưu trữ lịch sử</h4>
                <p className="text-xs text-gray-500">Lưu các bản dịch trên thiết bị</p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input type="checkbox" className="sr-only peer" defaultChecked />
                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-900"></div>
              </label>
            </div>
            <button className="flex items-center gap-2 text-red-500 text-sm font-bold hover:underline mt-2">
              <Trash2 size={16} />
              Xóa toàn bộ lịch sử
            </button>
          </div>
        </div>

        {/* Cột phải: Giọng nói & API */}
        <div className="flex flex-col gap-6">
          <SettingsCard title="Giọng nói" icon={Volume2}>
            <div className="space-y-6">
              <div>
                <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest block mb-2">Giọng đọc tiếng Việt</label>
                <div className="flex items-center justify-between p-3 bg-gray-50 rounded-xl border border-gray-100 cursor-pointer">
                  <span className="text-sm font-medium">Nữ (Miền Nam) - Tự nhiên</span>
                  <ChevronDown size={16} className="text-gray-400" />
                </div>
              </div>
              <div>
                <div className="flex justify-between mb-2">
                  <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Tốc độ đọc</label>
                  <span className="text-xs font-bold text-blue-700">Bình thường (1.0x)</span>
                </div>
                <input type="range" className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-blue-700" />
                <div className="flex justify-between mt-1 text-[10px] font-bold text-gray-400 uppercase">
                  <span>Chậm</span>
                  <span>Nhanh</span>
                </div>
              </div>
            </div>
          </SettingsCard>

          <SettingsCard title="API Dịch thuật" icon={Cpu}>
            <p className="text-xs text-gray-500 mb-4 leading-relaxed">Sử dụng khóa API riêng của bạn để vượt giới hạn ký tự và cá nhân hóa mô hình dịch.</p>
            <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest block mb-2">DEEPL PRO KEY (TÙY CHỌN)</label>
            <div className="relative mb-4">
              <input 
                type="password" 
                value="••••••••••••••••••••••••" 
                readOnly
                className="w-full pl-4 pr-10 py-3 bg-blue-50/50 border border-transparent rounded-xl text-sm font-mono"
              />
              <Eye className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
            </div>
            <button className="w-full py-2.5 border border-gray-200 text-gray-700 font-bold rounded-xl hover:bg-gray-50 transition-colors text-sm">
              Kiểm tra kết nối
            </button>
          </SettingsCard>
        </div>

      </div>
    </div>
  );
};

export default SettingsPage;