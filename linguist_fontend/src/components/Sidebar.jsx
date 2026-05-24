import React from 'react';
import { Languages, History, Star, Settings } from 'lucide-react';

const SidebarItem = ({ icon: Icon, label, active, onClick }) => (
  <div 
    onClick={onClick}
    className={`flex items-center gap-4 px-4 py-3 cursor-pointer transition-all duration-300 rounded-r-full mr-4 ${
      active ? 'bg-blue-600 text-white shadow-lg' : 'text-gray-500 hover:bg-gray-100 hover:text-gray-900'
    }`}
  >
    <Icon size={20} />
    <span className="font-medium text-[15px]">{label}</span>
  </div>
);

const Sidebar = ({ activeTab, setActiveTab }) => {
  return (
    <aside className="w-64 bg-white border-r border-gray-100 flex flex-col py-8 hidden md:flex flex-shrink-0 z-20">
      <div className="px-7 mb-10">
        <h1 className="text-2xl font-bold text-[#1a237e] tracking-tight">LinguistVN</h1>
        <p className="text-[10px] text-gray-400 font-bold uppercase tracking-[0.2em] mt-1">Precision Translation</p>
      </div>

      <nav className="flex-1 space-y-1">
        <SidebarItem 
          icon={Languages} label="Translate" 
          active={activeTab === 'translate'} 
          onClick={() => setActiveTab('translate')}
        />
        <SidebarItem 
          icon={History} label="History" 
          active={activeTab === 'history'} 
          onClick={() => setActiveTab('history')}
        />
        <SidebarItem icon={Star} label="Phrasebook" />
        <SidebarItem icon={Settings} label="Settings" />
      </nav>

      <div className="px-4 mt-auto">
        <button className="w-full py-3.5 px-4 bg-[#002884] text-white font-semibold rounded-xl hover:bg-blue-900 transition-all shadow-md active:scale-95 text-sm">
          Go Premium
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;