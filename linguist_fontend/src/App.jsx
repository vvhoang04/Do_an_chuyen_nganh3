import React, { useState } from 'react';
import { Languages, History as HistoryIcon, Star, Settings, LogOut } from 'lucide-react';

// Import các trang
import TranslatePage from './pages/TranslatePage';
import HistoryPage from './pages/HistoryPage';
import PhrasebookPage from './pages/PhrasebookPage';
import SettingsPage from './pages/SettingsPage';
import AuthLayout from './pages/AuthPage';

const SidebarItem = ({ icon: Icon, label, active, onClick }) => (
  <div 
    onClick={onClick}
    className={`flex items-center gap-4 px-4 py-3 cursor-pointer transition-all duration-300 rounded-r-full mr-4 group ${
      active ? 'bg-blue-600 text-white shadow-lg' : 'text-gray-500 hover:bg-gray-100 hover:text-blue-600'
    }`}
  >
    <Icon size={20} />
    <span className="font-semibold text-[15px]">{label}</span>
  </div>
);

export default function App() {
  // BẮT BUỘC: Mặc định là false để hiện trang Đăng nhập/Đăng ký trước
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [activeTab, setActiveTab] = useState('translate');

  const handleLogin = () => {
    setIsLoggedIn(true);
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
    setActiveTab('translate');
  };

  const renderContent = () => {
    switch(activeTab) {
      case 'translate': return <TranslatePage />;
      case 'history': return <HistoryPage />;
      case 'phrasebook': return <PhrasebookPage />;
      case 'settings': return <SettingsPage onLogout={handleLogout} />;
      default: return <TranslatePage />;
    }
  };

  // NẾU CHƯA ĐĂNG NHẬP: Trả về trang Auth và truyền hàm handleLogin xuống
  if (!isLoggedIn) {
    return <AuthLayout onLogin={handleLogin} />;
  }

  // NẾU ĐÃ ĐĂNG NHẬP: Hiện giao diện chính
  return (
    <div className="flex h-screen bg-[#F8F9FC] font-sans text-slate-900 overflow-hidden">
      <aside className="w-72 bg-white border-r border-gray-200 flex flex-col py-8 hidden md:flex flex-shrink-0">
        <div className="px-8 mb-12">
          <h1 className="text-3xl font-extrabold text-blue-900 tracking-tighter">LinguistVN</h1>
          <p className="text-[10px] text-blue-400 font-bold uppercase tracking-[0.2em] mt-1">Precision Translation</p>
        </div>

        <nav className="flex-1 space-y-2">
          <SidebarItem icon={Languages} label="Translate" active={activeTab === 'translate'} onClick={() => setActiveTab('translate')} />
          <SidebarItem icon={HistoryIcon} label="History" active={activeTab === 'history'} onClick={() => setActiveTab('history')} />
          <SidebarItem icon={Star} label="Phrasebook" active={activeTab === 'phrasebook'} onClick={() => setActiveTab('phrasebook')} />
          <SidebarItem icon={Settings} label="Settings" active={activeTab === 'settings'} onClick={() => setActiveTab('settings')} />
        </nav>

        <div className="px-6 mt-auto space-y-4">
          <div className="flex items-center justify-between p-3 bg-gray-50 rounded-2xl border border-gray-100">
            <div className="flex items-center gap-3">
              <img src="https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?q=80&w=100&h=100&auto=format&fit=crop" className="w-10 h-10 rounded-xl object-cover" alt="User" />
              <div>
                <p className="text-sm font-bold text-gray-800 leading-none">Alex Tran</p>
                <p className="text-[10px] text-gray-400 font-bold mt-1 uppercase">Free Plan</p>
              </div>
            </div>
            <button onClick={handleLogout} className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all"><LogOut size={18} /></button>
          </div>
          <button className="w-full py-4 px-4 bg-[#0A2558] text-white font-bold rounded-2xl hover:bg-black transition-all shadow-lg text-[11px] uppercase tracking-widest">Go Premium</button>
        </div>
      </aside>

      <main className="flex-1 overflow-y-auto p-6 md:p-12">
        <div className="max-w-7xl mx-auto">{renderContent()}</div>
      </main>
    </div>
  );
}