import React, { useState, useEffect } from 'react';
import { Languages, History as HistoryIcon, Star, Settings, LogOut } from 'lucide-react';

// Import các trang
import TranslatePage from './pages/TranslatePage';
import HistoryPage from './pages/HistoryPage';
import PhrasebookPage from './pages/PhrasebookPage';
import SettingsPage from './pages/SettingsPage';
import AuthLayout from './pages/AuthPage';

const DEFAULT_AVATAR = 'https://ui-avatars.com/api/?background=1e40af&color=fff&size=200&bold=true&name=';

const SidebarItem = ({ icon: Icon, label, active, onClick }) => (
  <div
    onClick={onClick}
    className={`flex items-center gap-4 px-4 py-3 cursor-pointer transition-all duration-300 rounded-r-full mr-4 group ${
      active
        ? 'bg-blue-600 text-white shadow-lg'
        : 'text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 hover:text-blue-600'
    }`}
  >
    <Icon size={20} />
    <span className="font-semibold text-[15px]">{label}</span>
  </div>
);

export default function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [user, setUser] = useState(null);
  const [activeTab, setActiveTab] = useState('translate');
  const [isDark, setIsDark] = useState(false);

  // Check login status on mount
  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    const token = localStorage.getItem('token');
    if (storedUser && token) {
      setUser(JSON.parse(storedUser));
      setIsLoggedIn(true);
    }
  }, []);

  // Toggle class 'dark' trên <html> mỗi khi isDark thay đổi
  useEffect(() => {
    if (isDark) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDark]);

  const handleLogin = () => {
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
    setIsLoggedIn(true);
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
    setIsLoggedIn(false);
    setActiveTab('translate');
  };

  // Callback khi user cập nhật profile / avatar từ SettingsPage
  const handleUserUpdate = (updatedUser) => {
    setUser(updatedUser);
    localStorage.setItem('user', JSON.stringify(updatedUser));
  };

  const avatarSrc = user?.avatar || `${DEFAULT_AVATAR}${encodeURIComponent(user?.fullName || 'U')}`;

  const renderContent = () => {
    switch(activeTab) {
      case 'translate':   return <TranslatePage />;
      case 'history':     return <HistoryPage />;
      case 'phrasebook':  return <PhrasebookPage />;
      case 'settings':    return (
        <SettingsPage
          onLogout={handleLogout}
          isDark={isDark}
          setIsDark={setIsDark}
          user={user}
          onUserUpdate={handleUserUpdate}
        />
      );
      default:            return <TranslatePage />;
    }
  };

  if (!isLoggedIn) {
    return <AuthLayout onLogin={handleLogin} />;
  }

  return (
    <div className="flex h-screen bg-[#F8F9FC] dark:bg-gray-900 font-sans text-slate-900 dark:text-gray-100 overflow-hidden transition-colors duration-300">
      {/* SIDEBAR */}
      <aside className="w-72 bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700 flex flex-col py-8 hidden md:flex flex-shrink-0 transition-colors duration-300">
        <div className="px-8 mb-12">
          <h1 className="text-3xl font-extrabold text-blue-900 dark:text-blue-400 tracking-tighter">LinguistVN</h1>
          <p className="text-[10px] text-blue-400 dark:text-blue-500 font-bold uppercase tracking-[0.2em] mt-1">Precision Translation</p>
        </div>

        <nav className="flex-1 space-y-2">
          <SidebarItem icon={Languages}    label="Translate"  active={activeTab === 'translate'}  onClick={() => setActiveTab('translate')} />
          <SidebarItem icon={HistoryIcon}  label="History"    active={activeTab === 'history'}    onClick={() => setActiveTab('history')} />
          <SidebarItem icon={Star}         label="Phrasebook" active={activeTab === 'phrasebook'} onClick={() => setActiveTab('phrasebook')} />
          <SidebarItem icon={Settings}     label="Settings"   active={activeTab === 'settings'}   onClick={() => setActiveTab('settings')} />
        </nav>

        <div className="px-6 mt-auto space-y-4">
          <div
            onClick={() => setActiveTab('settings')}
            className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700 rounded-2xl border border-gray-100 dark:border-gray-600 cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-600 transition-colors group"
          >
            <div className="flex items-center gap-3">
              {/* Avatar động từ user state */}
              <img
                src={avatarSrc}
                className="w-10 h-10 rounded-xl object-cover border border-gray-200 dark:border-gray-600 transition-all group-hover:scale-105"
                alt="User avatar"
                onError={(e) => { e.target.src = `${DEFAULT_AVATAR}${encodeURIComponent(user?.fullName || 'U')}`; }}
              />
              <div>
                <p className="text-sm font-bold text-gray-800 dark:text-gray-100 leading-none">{user?.fullName || 'Người dùng'}</p>
                <p className="text-[10px] text-gray-400 font-bold mt-1 uppercase">{user?.isPremium ? 'Premium' : 'Free Plan'}</p>
              </div>
            </div>
            <button
              onClick={(e) => { e.stopPropagation(); handleLogout(); }}
              className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/30 rounded-lg transition-all"
              title="Đăng xuất"
            >
              <LogOut size={18} />
            </button>
          </div>
          <button className="w-full py-4 px-4 bg-[#0A2558] dark:bg-blue-700 text-white font-bold rounded-2xl hover:bg-black dark:hover:bg-blue-800 transition-all shadow-lg text-[11px] uppercase tracking-widest">Go Premium</button>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <main className="flex-1 overflow-y-auto p-6 md:p-12 transition-colors duration-300">
        <div className="max-w-7xl mx-auto">{renderContent()}</div>
      </main>
    </div>
  );
}