
import React from 'react';
import { Home, Timer, NotebookPen, HeartHandshake, Settings } from 'lucide-react';

interface BottomNavProps {
  activeTab: 'home' | 'focus' | 'journal' | 'healing' | 'settings';
  onTabChange: (tab: 'home' | 'focus' | 'journal' | 'healing' | 'settings') => void;
}

const BottomNav: React.FC<BottomNavProps> = ({ activeTab, onTabChange }) => {
  const tabs = [
    { id: 'home' as const, icon: Home, label: 'Home' },
    { id: 'focus' as const, icon: Timer, label: 'Focus' },
    { id: 'journal' as const, icon: NotebookPen, label: 'Notes' },
    { id: 'healing' as const, icon: HeartHandshake, label: 'Healing' },
    { id: 'settings' as const, icon: Settings, label: 'Profile' },
  ];

  return (
    <div className="fixed bottom-0 left-0 right-0 bg-white/90 backdrop-blur-xl border-t border-pink-100 px-4 safe-pb pt-4 flex justify-around items-center z-50">
      {tabs.map((tab) => (
        <button
          key={tab.id}
          onClick={() => onTabChange(tab.id)}
          className={`flex flex-col items-center gap-1 transition-all duration-300 active:scale-90 ${activeTab === tab.id ? 'text-pink-500' : 'text-gray-400'}`}
        >
          <div className={`p-2 px-4 rounded-2xl transition-all ${activeTab === tab.id ? 'bg-pink-100' : 'bg-transparent'}`}>
            <tab.icon className="w-5 h-5" />
          </div>
          <span className="text-[9px] font-black uppercase tracking-tighter">{tab.label}</span>
        </button>
      ))}
    </div>
  );
};

export default BottomNav;
