import React from 'react';
import { LayoutDashboard, TrendingUp, Briefcase, History, Wallet, LogOut, User as UserIcon, Shield } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { motion } from 'framer-motion';

const Navbar = ({ activeTab, setActiveTab }) => {
  const { user, logoutUser } = useAuth();
  
  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard size={18} /> },
    { id: 'market', label: 'Markets', icon: <TrendingUp size={18} /> },
    { id: 'portfolio', label: 'Portfolio', icon: <Briefcase size={18} /> },
    { id: 'transactions', label: 'Timeline', icon: <History size={18} /> },
    { id: 'wallet', label: 'Wallet', icon: <Wallet size={18} /> },
  ];

  return (
    <nav className="bg-white/95 backdrop-blur-sm border-b border-[#e7edf5] sticky top-0 z-50 h-18">
      <div className="app-shell h-full flex items-center justify-between">
        <div className="flex items-center gap-12 h-full">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-[#00D09C] flex items-center justify-center text-white shadow-lg shadow-[#00D09C]/10">
              <TrendingUp size={22} strokeWidth={2.5} />
            </div>
            <span className="text-xl font-black tracking-tight text-[#1c1c1c]">Capitally</span>
          </div>

          <div className="hidden lg:flex items-center h-full gap-2">
            {navItems.map((item) => (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`flex items-center gap-2 px-5 h-full transition-all relative group ${
                  activeTab === item.id 
                    ? 'text-[#00D09C]' 
                    : 'text-[#94a3b8] hover:text-[#1c1c1c]'
                }`}
              >
                <span className="font-extrabold text-[12px] tracking-[0.08em] uppercase">{item.label}</span>
                {activeTab === item.id && (
                  <motion.div 
                    layoutId="activeTab"
                    className="absolute bottom-0 left-0 right-0 h-0.75 bg-[#00D09C] rounded-t-full"
                  />
                )}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-8">
          <div className="hidden sm:flex items-center gap-3 pr-6 border-r border-[#ececec]">
            <div className="w-10 h-10 rounded-full bg-[#f6f9fe] border border-[#ececec] flex items-center justify-center text-[#94a3b8]">
              <UserIcon size={18} />
            </div>
            <div>
              <p className="text-[10px] font-bold text-[#94a3b8] uppercase tracking-widest leading-none mb-1">Account</p>
              <p className="text-sm font-black text-[#1c1c1c] leading-none">{user?.name}</p>
            </div>
          </div>
          <button 
            onClick={logoutUser}
            className="flex items-center gap-2 text-[#94a3b8] hover:text-red-500 font-bold text-xs transition-colors"
          >
            <LogOut size={20} />
            <span className="hidden md:inline uppercase tracking-widest">Sign Out</span>
          </button>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
