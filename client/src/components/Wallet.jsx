import React, { useState } from 'react';
import { 
  Wallet as WalletIcon, ArrowUpRight, ArrowDownRight, CreditCard, 
  ShieldCheck, History, DollarSign, Zap, Target, Activity,
  Lock, Key, Share2, TrendingUp, Plus
} from 'lucide-react';
import { motion } from 'framer-motion';

const Wallet = ({ user, onUpdateBalance }) => {
  const [amount, setAmount] = useState('');
  const [loading, setLoading] = useState(false);

  const handleUpdate = async (type) => {
    if (!amount || parseFloat(amount) <= 0) return;
    setLoading(true);
    try {
      await onUpdateBalance(type, parseFloat(amount));
      setAmount('');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="main-container animate-fade-in">
      <div className="mb-10">
        <h1 className="section-title">Wallet & Funds</h1>
        <p className="section-subtitle">Manage your capital and settlement status</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Balance & Actions */}
        <div className="lg:col-span-12">
          <div className="pro-card p-10 flex flex-col md:flex-row items-center justify-between gap-10 bg-white shadow-xl shadow-[#00D09C]/5">
            <div className="space-y-4">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#00D09C]/10 border border-[#00D09C]/20">
                <span className="w-2 h-2 rounded-full bg-[#00D09C] animate-pulse"></span>
                <span className="text-[10px] font-bold text-[#00D09C] uppercase tracking-[0.2em]">Liquid Capital</span>
              </div>
              <h2 className="text-5xl font-black text-[#1c1c1c] tracking-tighter">₹{(user.walletBalance || 0).toLocaleString()}</h2>
              <p className="text-sm font-bold text-[#94a3b8] uppercase tracking-widest">Available for immediate deployment</p>
            </div>
            
            <div className="flex flex-col gap-4 w-full md:w-110">
              <div className="bg-[#fcfdfe] p-6 rounded-2xl border border-[#ececec] focus-within:border-[#00D09C] transition-all">
                <p className="text-[10px] font-bold text-[#94a3b8] uppercase tracking-[0.2em] mb-3">Transaction Amount</p>
                <div className="relative">
                  <span className="absolute left-0 top-1/2 -translate-y-1/2 text-3xl font-bold text-[#1c1c1c]">₹</span>
                  <input 
                    type="number" 
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    placeholder="0"
                    className="w-full pro-input bg-transparent border-0! shadow-none! focus:shadow-none! text-3xl font-black text-[#1c1c1c] pl-8 placeholder:text-[#d9e2ee]"
                  />
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <button
                   onClick={() => handleUpdate('DEPOSIT')}
                   disabled={loading || !amount}
                   className="py-4 bg-[#00D09C] text-white rounded-2xl font-black text-[11px] uppercase tracking-[0.16em] hover:bg-[#00b386] transition-all shadow-lg shadow-[#00D09C]/10 active:scale-95 disabled:opacity-30"
                >
                  Deposit
                </button>
                <button
                   onClick={() => handleUpdate('WITHDRAW')}
                   disabled={loading || !amount || parseFloat(amount) > user.walletBalance}
                   className="py-4 bg-white border border-[#dde3eb] text-[#6b7280] rounded-2xl font-black text-[11px] uppercase tracking-[0.16em] hover:border-red-500 hover:text-red-500 transition-all active:scale-95 disabled:opacity-30"
                >
                  Withdraw
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Status Indicators */}
        <div className="lg:col-span-12 grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            { icon: <ShieldCheck size={24} />, title: "Institutional Grade", desc: "Military-spec data encryption" },
            { icon: <History size={24} />, title: "T+1 Settlement", desc: "Next-day fund availability" },
            { icon: <Activity size={24} />, title: "System Health", desc: "Operational and monitoring active" }
          ].map((item, i) => (
            <div key={i} className="pro-card p-6 flex flex-col items-center text-center gap-4 group">
              <div className="p-4 rounded-2xl bg-[#f6f9fe] text-[#00D09C] group-hover:scale-110 transition-transform">
                {item.icon}
              </div>
              <div>
                <p className="text-sm font-black text-[#1c1c1c] uppercase tracking-tight mb-1">{item.title}</p>
                <p className="text-xs font-bold text-[#94a3b8] uppercase tracking-widest leading-loose">{item.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Wallet;
