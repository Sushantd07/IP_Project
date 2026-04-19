import React, { useState } from 'react';
import { 
  TrendingUp, TrendingDown, DollarSign, Search, Filter, 
  ArrowUpRight, ArrowDownRight, Zap, Info, ShieldCheck,
  ChevronRight, BarChart2, BadgeDollarSign
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const Market = ({ stocks, onTrade }) => {
  const [searchTerm, setSearchTerm] = useState('');

  const filteredStocks = stocks.filter(stock => 
    stock.symbol.toLowerCase().includes(searchTerm.toLowerCase()) ||
    stock.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="main-container animate-fade-in">
      <div className="flex flex-col md:flex-row justify-between items-end gap-6 mb-10">
        <div>
          <h1 className="section-title">Market Assets</h1>
          <p className="section-subtitle">Real-time quotes for top-performing institutional assets</p>
        </div>
        
        <div className="w-full md:w-96 relative group">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-[#94a3b8] group-focus-within:text-[#00D09C] transition-colors" size={18} />
          <input 
            type="text" 
            placeholder="Search by name or symbol..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pro-input pl-12 pr-4 h-12 text-sm"
          />
        </div>
      </div>

      <div className="pro-card overflow-hidden table-shell">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-[#fcfdfe] border-b border-[#ececec]">
              <th className="px-8 py-5 text-[11px] font-bold text-[#7c7c7c] uppercase tracking-widest">Instrument</th>
              <th className="px-8 py-5 text-[11px] font-bold text-[#7c7c7c] uppercase tracking-widest text-right">Price</th>
              <th className="px-8 py-5 text-[11px] font-bold text-[#7c7c7c] uppercase tracking-widest text-right">Change</th>
              <th className="px-8 py-5 text-[11px] font-bold text-[#7c7c7c] uppercase tracking-widest text-center">Operation</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#f0f0f0]">
            {filteredStocks.map((stock) => (
              <tr key={stock.symbol} className="hover:bg-[#fcfdfe] transition-all group">
                <td className="px-8 py-6">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-2xl bg-[#f6f9fe] group-hover:bg-[#00D09C]/10 flex items-center justify-center font-bold text-sm text-[#00D09C] transition-colors border border-transparent group-hover:border-[#00D09C]/20">
                      {stock.symbol[0]}
                    </div>
                    <div>
                      <p className="text-sm font-bold text-[#1c1c1c] mb-0.5">{stock.name}</p>
                      <p className="text-[10px] font-bold text-[#94a3b8] tracking-widest uppercase">{stock.symbol}</p>
                    </div>
                  </div>
                </td>
                <td className="px-8 py-6 text-right">
                  <p className="text-sm font-bold text-[#1c1c1c]">₹{stock.currentPrice.toLocaleString()}</p>
                </td>
                <td className="px-8 py-6 text-right">
                  <div className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold ${
                    stock.change >= 0 ? 'bg-[#00D09C]/10 text-[#00D09C]' : 'bg-red-50 text-red-500'
                  }`}>
                    {stock.change >= 0 ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
                    {Math.abs(stock.change)}%
                  </div>
                </td>
                <td className="px-8 py-6">
                  <div className="flex justify-center gap-2.5">
                    <button 
                      onClick={() => onTrade('BUY', stock)}
                      className="min-w-22 px-4 py-2.5 rounded-xl bg-[#00D09C] text-white text-[11px] font-extrabold uppercase tracking-[0.12em] hover:bg-[#00b386] transition-all shadow-sm active:scale-95"
                    >
                      Buy
                    </button>
                    <button 
                      onClick={() => onTrade('SELL', stock)}
                      className="min-w-22 px-4 py-2.5 rounded-xl border border-[#dde3eb] text-[#6b7280] text-[11px] font-extrabold uppercase tracking-[0.12em] hover:border-red-500 hover:text-red-500 transition-all active:scale-95"
                    >
                      Sell
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        
        {filteredStocks.length === 0 && (
          <div className="py-24 text-center">
            <Search size={40} className="mx-auto text-[#ececec] mb-4" />
            <p className="text-sm font-bold text-[#94a3b8] uppercase tracking-widest">No matching instruments</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Market;
