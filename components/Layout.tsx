import React from 'react';
import { Tab } from '../types';

interface LayoutProps {
  children: React.ReactNode;
  activeTab: Tab;
  onTabChange: (tab: Tab) => void;
}

export const Layout: React.FC<LayoutProps> = ({ children, activeTab, onTabChange }) => {
  const navItems: { id: Tab; icon: string; label: string }[] = [
    { id: 'schedule', icon: 'fa-calendar-days', label: '行程' },
    { id: 'bookings', icon: 'fa-ticket', label: '預訂' },
    { id: 'expense', icon: 'fa-wallet', label: '記帳' },
    { id: 'journal', icon: 'fa-book-open', label: '日記' },
    { id: 'planning', icon: 'fa-list-check', label: '清單' },
    { id: 'members', icon: 'fa-users', label: '夥伴' },
  ];

  return (
    <div className="min-h-screen bg-paper bg-paper-pattern relative overflow-hidden flex flex-col">
      {/* Top Status Bar Decoration - Extends into the notch */}
      <div className="fixed top-0 left-0 w-full h-safe-top bg-paper/80 backdrop-blur-sm z-50 pt-safe"></div>
      
      {/* Main Content with dynamic padding for safety areas */}
      <main className="flex-1 max-w-md mx-auto w-full px-4 pt-safe pb-safe-nav overflow-y-auto no-scrollbar">
        <div className="mt-4 pb-24">
           {children}
        </div>
      </main>

      {/* Bottom Navigation with Safe Area Padding */}
      <div className="fixed bottom-0 left-0 w-full bg-white/90 backdrop-blur-md border-t-2 border-primary/10 z-50 pb-safe">
        <div className="max-w-md mx-auto flex justify-between px-2 pt-2 pb-2">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => onTabChange(item.id)}
              className={`
                flex flex-col items-center justify-center w-full py-1 rounded-xl transition-all duration-200
                ${activeTab === item.id 
                  ? 'text-primary -translate-y-2' 
                  : 'text-gray-400 hover:text-primary/60'}
              `}
            >
              <div className={`
                w-10 h-10 rounded-full flex items-center justify-center text-lg mb-1 transition-all
                ${activeTab === item.id ? 'bg-primary/10 shadow-sm scale-110' : ''}
              `}>
                <i className={`fa-solid ${item.icon}`}></i>
              </div>
              <span className="text-[10px] font-bold tracking-wide">{item.label}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};