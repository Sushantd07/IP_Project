import React from 'react';
import { 
  Briefcase, TrendingUp, TrendingDown, Target, 
  ArrowUpRight, ArrowDownRight, Activity, 
  Layers, Boxes, RotateCcw, PieChart, ShieldCheck
} from 'lucide-react';
import { motion } from 'framer-motion';

const Portfolio = ({ user, stocks, onUndo, undoing, onTrade }) => {
  const analytics = user?.analytics || {};
  const holdings = user?.holdings || [];

  return (
    <div className="main-container animate-fade-in">
      <div className="flex flex-col md:flex-row justify-between items-end gap-6 mb-10">
        <div>
          <h1 className="section-title">My Holdings</h1>
          <p className="section-subtitle">Detailed breakdown of your current investment portfolio</p>
        </div>
        
        <button 
          onClick={onUndo}
          disabled={undoing || holdings.length === 0}
          className="px-6 py-3 rounded-xl border border-[#ececec] bg-white hover:border-red-500 hover:text-red-500 transition-all font-bold text-xs flex items-center gap-3 disabled:opacity-30 shadow-sm"
        >
          <RotateCcw size={16} className={undoing ? 'animate-spin' : ''} />
          REVERT LAST TRADE
        </button>
      </div>

      <div className="pro-card overflow-hidden table-shell">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-[#fcfdfe] border-b border-[#ececec]">
              <th className="px-8 py-5 text-[11px] font-bold text-[#7c7c7c] uppercase tracking-widest">Asset</th>
              <th className="px-8 py-5 text-[11px] font-bold text-[#7c7c7c] uppercase tracking-widest text-right">Avg Price</th>
              <th className="px-8 py-5 text-[11px] font-bold text-[#7c7c7c] uppercase tracking-widest text-right">Market Price</th>
              <th className="px-8 py-5 text-[11px] font-bold text-[#7c7c7c] uppercase tracking-widest text-right">Returns</th>
              <th className="px-8 py-5 text-[11px] font-bold text-[#7c7c7c] uppercase tracking-widest text-right">Current Value</th>
              <th className="px-8 py-5 text-[11px] font-bold text-[#7c7c7c] uppercase tracking-widest text-center">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#f0f0f0]">
            {holdings.map((holding) => {
              const stockData = stocks.find(s => s.symbol === holding.symbol) || {};
              const currentPrice = stockData.currentPrice || holding.avgPrice;
              const currentValuation = currentPrice * holding.quantity;
              const investedAmount = (holding.avgPrice || 0) * holding.quantity;
              const profit = currentValuation - investedAmount;
              const profitPercentage = investedAmount > 0 ? ((profit / investedAmount) * 100).toFixed(2) : '0.00';
              const isUp = profit >= 0;

              return (
                <tr key={holding.symbol} className="hover:bg-[#fcfdfe] transition-all group">
                  <td className="px-8 py-6">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-2xl bg-[#f6f9fe] group-hover:bg-[#00D09C]/10 flex items-center justify-center font-bold text-sm text-[#00D09C] transition-colors border border-transparent group-hover:border-[#00D09C]/20">
                        {holding.symbol[0]}
                      </div>
                      <div>
                        <p className="text-sm font-bold text-[#1c1c1c] mb-0.5">{holding.symbol}</p>
                        <p className="text-[10px] font-bold text-[#94a3b8] uppercase tracking-widest">{holding.quantity} SHARES</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-8 py-6 text-right">
                    <p className="text-sm font-semibold text-[#53575f]">₹{holding.avgPrice.toLocaleString()}</p>
                  </td>
                  <td className="px-8 py-6 text-right">
                    <p className="text-sm font-semibold text-[#53575f]">₹{currentPrice.toLocaleString()}</p>
                  </td>
                  <td className="px-8 py-6 text-right">
                    <div className={`inline-flex flex-col items-end ${isUp ? 'text-[#00D09C]' : 'text-red-500'}`}>
                      <p className="text-sm font-bold">{isUp ? '+' : ''}₹{Math.abs(profit).toLocaleString()}</p>
                      <p className="text-[10px] font-bold uppercase tracking-widest">{isUp ? '+' : ''}{profitPercentage}%</p>
                    </div>
                  </td>
                  <td className="px-8 py-6 text-right">
                    <p className="text-sm font-bold text-[#1c1c1c]">₹{currentValuation.toLocaleString()}</p>
                  </td>
                  <td className="px-8 py-6 text-center">
                    <button
                      onClick={() => onTrade('SELL', {
                        symbol: holding.symbol,
                        name: stockData.name || holding.symbol,
                        currentPrice: currentPrice,
                      })}
                      className="min-w-22 px-4 py-2.5 rounded-xl border border-[#dde3eb] text-[#6b7280] text-[11px] font-extrabold uppercase tracking-[0.12em] hover:border-red-500 hover:text-red-500 transition-all active:scale-95"
                    >
                      Sell
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        
        {holdings.length === 0 && (
          <div className="py-24 text-center">
            <Briefcase size={40} className="mx-auto text-[#ececec] mb-4" />
            <p className="text-sm font-bold text-[#94a3b8] uppercase tracking-widest">Your portfolio is empty</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Portfolio;
