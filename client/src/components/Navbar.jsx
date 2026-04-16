import React from 'react';
import { LayoutDashboard, ShoppingCart, Briefcase, History, Wallet } from 'lucide-react';

const Navbar = ({ activeTab, setActiveTab }) => {
  const tabs = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'market', label: 'Market', icon: ShoppingCart },
    { id: 'portfolio', label: 'Portfolio', icon: Briefcase },
    { id: 'transactions', label: 'History', icon: History },
  ];

  return (
    <nav className="bg-healthcare-blue text-white w-full h-16 sticky top-0 z-50 shadow-md flex items-center justify-between px-6">
      <div className="flex items-center space-x-2">
        <div className="bg-white p-1.5 rounded-lg shadow-inner">
          <Briefcase className="text-healthcare-blue h-6 w-6" />
        </div>
        <span className="font-bold text-xl tracking-tight">ICARE Invest</span>
      </div>

      <div className="hidden md:flex space-x-8">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex items-center space-x-2 text-sm font-medium transition-colors hover:text-healthcare-teal ${
              activeTab === tab.id ? 'text-healthcare-teal border-b-2 border-healthcare-teal pb-1' : 'text-slate-300'
            }`}
          >
            <tab.icon size={18} />
            <span>{tab.label}</span>
          </button>
        ))}
      </div>

      <div className="flex items-center space-x-4">
        <button 
          onClick={() => setActiveTab('wallet')}
          className="flex items-center space-x-2 bg-healthcare-teal px-4 py-1.5 rounded-full text-white text-sm font-semibold hover:opacity-90 transition-all shadow-lg"
        >
          <Wallet size={16} />
          <span>My Wallet</span>
        </button>
      </div>
    </nav>
  );
};

export default Navbar;
