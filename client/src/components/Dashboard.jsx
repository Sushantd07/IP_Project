import React from 'react';
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer 
} from 'recharts';
import { 
  TrendingUp, TrendingDown, DollarSign, PieChart, Activity, 
  ArrowUpRight, ArrowDownRight, Zap, Target, Award,
  ShieldCheck, BarChart3, Clock, Wallet
} from 'lucide-react';
import { motion } from 'framer-motion';

const Dashboard = ({ user, stocks, transactions }) => {
  const analytics = user?.analytics || {};
  
  const stats = [
    { 
      label: 'Total Value', 
      value: `₹${(analytics.totalHoldingsValue || 0).toLocaleString()}`, 
      change: '+12.5%', 
      isUp: true, 
      icon: <DollarSign size={18} />,
      color: 'emerald'
    },
    { 
      label: 'Day\'s P&L', 
      value: `${(analytics.totalProfit || 0) >= 0 ? '+' : ''}₹${(analytics.totalProfit || 0).toLocaleString()}`, 
      change: `${(analytics.totalProfitPercentage || 0).toFixed(2)}%`, 
      isUp: (analytics.totalProfit || 0) >= 0, 
      icon: <TrendingUp size={18} />,
      color: (analytics.totalProfit || 0) >= 0 ? 'emerald' : 'rose'
    },
    { 
      label: 'Risk Status', 
      value: analytics.riskLevel || 'Low Risk', 
      icon: <ShieldCheck size={18} />,
      color: 'amber'
    },
    { 
      label: 'Available Funds', 
      value: `₹${(user.walletBalance || 0).toLocaleString()}`, 
      icon: <Wallet size={18} />,
      color: 'emerald'
    },
  ];

  const chartData = stocks.slice(0, 10).map(s => ({
    name: s.symbol,
    val: s.currentPrice
  }));

  return (
    <div className="main-container animate-fade-in">
      {/* Header with Title */}
      <div className="mb-8">
        <h1 className="section-title">Dashboard</h1>
        <p className="section-subtitle">Financial summary and real-time portfolio performance</p>
      </div>

      {/* Primary Metrics Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6 mb-8">
        {stats.map((stat) => (
          <div key={stat.label} className="pro-card p-6 flex flex-col justify-between min-h-32">
            <div>
              <p className="text-xs font-semibold text-[#7c7c7c] uppercase tracking-wider mb-2">{stat.label}</p>
              <h3 className={`font-bold text-[#1c1c1c] leading-tight ${stat.label === 'Risk Status' ? 'text-[1.6rem]' : 'text-2xl'}`}>
                {stat.value}
              </h3>
            </div>
            {stat.change && (
              <div className={`mt-3 flex items-center gap-1 text-sm font-bold ${stat.isUp ? 'text-[#00D09C]' : 'text-red-500'}`}>
                {stat.isUp ? <ArrowUpRight size={16} /> : <ArrowDownRight size={16} />}
                {stat.change}
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Main Content Sections */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-8">
        {/* Left Column: Asset Allocation & Strategy */}
        <div className="xl:col-span-8 space-y-8">
          {/* Allocation Matrix Card */}
          <div className="pro-card p-8">
            <div className="flex items-center justify-between mb-8">
              <h3 className="text-lg font-bold text-[#1c1c1c]">Sector Allocation</h3>
              <button className="text-[#00D09C] text-sm font-bold hover:underline">Full Report</button>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
              <div className="space-y-6">
                {Object.entries(analytics.diversification || {}).slice(0, 5).map(([key, val]) => (
                  <div key={key} className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="font-semibold text-[#444444]">{key}</span>
                      <span className="font-bold text-[#1c1c1c]">{val}%</span>
                    </div>
                    <div className="h-2 bg-[#f0f3f7] rounded-full overflow-hidden">
                      <motion.div 
                        initial={{ width: 0 }}
                        animate={{ width: `${val}%` }}
                        transition={{ duration: 1, ease: "easeOut" }}
                        className="h-full bg-[#00D09C]"
                      />
                    </div>
                  </div>
                ))}
              </div>
              
              <div className="flex flex-col items-center justify-center bg-[#fdfdfd] border border-[#f0f0f0] rounded-2xl p-6">
                <div className={`w-16 h-16 rounded-full flex items-center justify-center mb-4 ${
                  (analytics.totalProfit || 0) >= 0 ? 'bg-[#00D09C]/10 text-[#00D09C]' : 'bg-red-50 text-red-500'
                }`}>
                  <Activity size={32} />
                </div>
                <p className="text-xs font-bold text-[#7c7c7c] uppercase tracking-widest mb-1">Risk Profile</p>
                <p className="text-xl font-bold text-[#1c1c1c] text-center">{analytics.riskLevel || 'Optimized'}</p>
                <div className="mt-4 px-4 py-1.5 bg-white border border-[#ececec] rounded-full text-[10px] font-bold text-[#7c7c7c]">
                  REBALANCED TODAY
                </div>
              </div>
            </div>
          </div>

          {/* Activity Section */}
          <div className="pro-card p-8">
            <h3 className="text-lg font-bold text-[#1c1c1c] mb-6">Recent Activity</h3>
            <div className="space-y-4">
              {transactions.slice(0, 5).map((tx, idx) => (
                <div key={tx._id || idx} className="flex items-center justify-between p-4 bg-[#fcfdfe] border border-[#f0f0f0] rounded-xl">
                  <div className="flex items-center gap-4">
                    <div className={`w-10 h-10 rounded-lg flex items-center justify-center font-bold text-xs ${
                      tx.type === 'BUY' ? 'bg-[#00D09C]/10 text-[#00D09C]' : 'bg-red-50 text-red-500'
                    }`}>
                      {tx.type === 'BUY' ? 'B' : 'S'}
                    </div>
                    <div>
                      <p className="text-sm font-bold text-[#1c1c1c]">{tx.symbol}</p>
                      <p className="text-[10px] font-bold text-[#7c7c7c] uppercase tracking-widest">{new Date(tx.date).toLocaleDateString()}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-bold text-[#1c1c1c]">₹{tx.totalAmount.toLocaleString()}</p>
                    <p className="text-[10px] font-bold text-[#00D09C]">COMPLETED</p>
                  </div>
                </div>
              ))}
              {transactions.length === 0 && (
                <div className="text-center py-10 opacity-30">
                  <p className="text-sm font-semibold">No recent transactions</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right Column: Market Trends & Quick Actions */}
        <div className="xl:col-span-4 space-y-8">
          <div className="pro-card p-8">
            <h3 className="text-lg font-bold text-[#1c1c1c] mb-6">Market Trends</h3>
            <div className="space-y-6">
              {stocks.slice(0, 6).map(stock => (
                 <div key={stock.symbol} className="flex items-center justify-between group">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-xl bg-[#f6f9fe] group-hover:bg-[#00D09C]/10 flex items-center justify-center font-bold text-sm text-[#00D09C] transition-colors">
                        {stock.symbol[0]}
                      </div>
                      <div>
                        <p className="text-sm font-bold text-[#1c1c1c]">{stock.symbol}</p>
                        <p className="text-[10px] font-semibold text-[#7c7c7c] truncate w-24">{stock.name}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-bold text-[#1c1c1c]">₹{stock.currentPrice.toLocaleString()}</p>
                      <div className={`flex items-center justify-end gap-1 text-[10px] font-bold ${stock.change >= 0 ? 'text-[#00D09C]' : 'text-red-500'}`}>
                        {stock.change >= 0 ? <TrendingUp size={10} /> : <TrendingDown size={10} />}
                        {Math.abs(stock.change)}%
                      </div>
                    </div>
                 </div>
              ))}
            </div>
            <button className="w-full mt-8 py-3 bg-[#f6f9fe] text-[#00D09C] rounded-xl font-bold text-xs hover:bg-[#00D09C]/5 transition-all">
              EXPLORE ALL MARKETS
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
