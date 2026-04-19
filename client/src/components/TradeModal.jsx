import React, { useState, useEffect } from 'react';
import { 
  X, ShoppingCart, TrendingUp, DollarSign, ArrowRight, 
  ShieldCheck, Info, AlertCircle, Zap, Activity
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const TradeModal = ({ isOpen, onClose, tradeType, stock, userBalance, onConfirm }) => {
  const [quantity, setQuantity] = useState('');
  const [total, setTotal] = useState(0);
  const ownedQuantity = tradeType === 'SELL' ? Number(stock?.ownedQuantity || 0) : null;

  useEffect(() => {
    if (stock) {
      setTotal(parseFloat(quantity || 0) * (stock.currentPrice || stock.price || 0));
    }
  }, [quantity, stock]);

  useEffect(() => {
    if (!isOpen) {
      setQuantity('');
      setTotal(0);
    }
  }, [isOpen]);

  const canAfford = tradeType === 'SELL' || total <= userBalance;
  const hasShares = tradeType !== 'SELL' || ownedQuantity > 0;
  const withinOwned = tradeType !== 'SELL' || (Number(quantity) <= ownedQuantity);
  const isValid = Number(quantity) > 0 && Number.isInteger(Number(quantity)) && canAfford && hasShares && withinOwned;

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-100 flex items-center justify-center p-6 sm:p-10">
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="absolute inset-0 bg-[#07080d]/40 backdrop-blur-sm"
        />
        
        <motion.div 
          initial={{ scale: 0.95, opacity: 0, y: 30 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.95, opacity: 0, y: 30 }}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          className="pro-card w-full max-w-xl p-12 relative z-10 border-[#ececec] shadow-2xl bg-white"
        >
          {/* Close Button */}
          <button 
            onClick={onClose}
            className="absolute top-10 right-10 p-2 text-[#94a3b8] hover:text-[#1c1c1c] hover:bg-[#f6f9fe] rounded-xl transition-all"
          >
            <X size={22} />
          </button>

          {/* Modal Header */}
          <div className="text-center mb-12">
            <div className="w-full mx-auto mb-8 flex items-center justify-center">
              <div className={`w-20 h-20 rounded-3xl flex items-center justify-center shadow-2xl ${
                tradeType === 'BUY' 
                  ? 'bg-[#00D09C] text-white shadow-[#00D09C]/20' 
                  : 'bg-red-500 text-white shadow-red-500/20'
              }`}>
                {tradeType === 'BUY' ? <ShoppingCart size={32} /> : <TrendingUp size={32} className="rotate-180" />}
              </div>
            </div>
            <h2 className="text-4xl font-black text-[#1c1c1c] tracking-tight mb-2">
              {tradeType === 'BUY' ? 'Execute Buy' : 'Execute Sell'}
            </h2>
            <p className="text-[10px] font-black text-[#94a3b8] uppercase tracking-[0.25em]">Direct Market Access (DMA)</p>
          </div>

          <div className="space-y-10">
            {/* Asset Info Card */}
            <div className="p-8 rounded-3xl bg-[#f6f9fe] border border-[#ececec] flex items-center justify-between">
              <div>
                <p className="text-[10px] font-black text-[#94a3b8] uppercase tracking-[0.2em] mb-2">Security Identifier</p>
                <div className="flex items-center gap-4">
                  <span className="text-2xl font-black text-[#1c1c1c] uppercase tracking-tight">{stock?.symbol}</span>
                  <span className="px-3 py-1.5 rounded-lg bg-white border border-[#ececec] text-[10px] font-black text-[#00D09C] uppercase tracking-widest shadow-sm">Equity</span>
                </div>
              </div>
              <div className="text-right">
                <p className="text-[10px] font-black text-[#94a3b8] uppercase tracking-[0.2em] mb-2">Quote Price</p>
                <p className="text-2xl font-black text-[#1c1c1c] tracking-tighter tabular-nums">₹{(stock?.currentPrice || stock?.price || 0).toLocaleString()}</p>
              </div>
            </div>

            {/* Input Section */}
            <div className="space-y-4">
              <label className="text-[10px] font-black text-[#94a3b8] uppercase tracking-[0.2em] ml-1 text-center block">Total Units to {tradeType === 'BUY' ? 'Acquire' : 'Liquidate'}</label>
              <div className="relative group">
                <div className="absolute left-8 top-1/2 -translate-y-1/2 text-[#ececec] group-focus-within:text-[#00D09C] transition-colors">
                   <Activity size={24} />
                </div>
                <input 
                  type="number"
                  value={quantity}
                  onChange={(e) => setQuantity(e.target.value)}
                  placeholder="0"
                  min="1"
                  step="1"
                  max={tradeType === 'SELL' ? ownedQuantity : undefined}
                  autoFocus
                  className="w-full pro-input py-8 pl-20 pr-8 text-4xl font-black tracking-tighter text-center"
                />
              </div>
              {tradeType === 'SELL' && (
                <p className="text-center text-[10px] font-black uppercase tracking-widest text-[#94a3b8]">
                  Available to sell: {ownedQuantity} shares
                </p>
              )}
            </div>

            {/* Price Preview Card */}
            <div className="space-y-4">
              <div className="p-10 rounded-4xl bg-[#fcfdfe] border border-[#ececec] space-y-8 shadow-inner shadow-[#f6f9fe]">
                <div className="flex justify-between items-center text-center px-4">
                  <div className="flex-1">
                    <p className="text-[10px] font-black text-[#94a3b8] uppercase tracking-[0.2em] mb-2">Total Consideration</p>
                    <p className={`text-4xl font-black tracking-tighter tabular-nums ${canAfford ? 'text-[#1c1c1c]' : 'text-red-500'}`}>
                      ₹{total.toLocaleString()}
                    </p>
                  </div>
                </div>
                
                {!canAfford && (
                  <motion.div 
                    initial={{ opacity: 0, y: -5 }} animate={{ opacity: 1, y: 0 }}
                    className="flex items-center justify-center gap-3 p-4 bg-red-50 border border-red-100 rounded-2xl text-red-500"
                  >
                    <AlertCircle size={14} />
                    <span className="text-[10px] font-black uppercase tracking-widest">Insufficient Liquid Capital</span>
                  </motion.div>
                )}
                {tradeType === 'SELL' && !hasShares && (
                  <motion.div 
                    initial={{ opacity: 0, y: -5 }} animate={{ opacity: 1, y: 0 }}
                    className="flex items-center justify-center gap-3 p-4 bg-red-50 border border-red-100 rounded-2xl text-red-500"
                  >
                    <AlertCircle size={14} />
                    <span className="text-[10px] font-black uppercase tracking-widest">No Shares Available To Sell</span>
                  </motion.div>
                )}
                {tradeType === 'SELL' && hasShares && !withinOwned && Number(quantity) > 0 && (
                  <motion.div 
                    initial={{ opacity: 0, y: -5 }} animate={{ opacity: 1, y: 0 }}
                    className="flex items-center justify-center gap-3 p-4 bg-red-50 border border-red-100 rounded-2xl text-red-500"
                  >
                    <AlertCircle size={14} />
                    <span className="text-[10px] font-black uppercase tracking-widest">Cannot Sell More Than Owned Quantity</span>
                  </motion.div>
                )}

                <div className="flex justify-between items-center pt-8 border-t border-[#f6f9fe]">
                  <span className="text-[10px] font-black text-[#94a3b8] uppercase tracking-[0.2em]">Settled Balance</span>
                  <span className="text-sm font-black text-[#1c1c1c] tabular-nums">₹{userBalance.toLocaleString()}</span>
                </div>
              </div>
            </div>

            {/* Confirmation Area */}
            <div className="pt-4 space-y-6 text-center">
              <button
                onClick={() => onConfirm(parseInt(quantity))}
                disabled={!isValid}
                className={`w-full py-6 rounded-3xl font-black text-[12px] uppercase tracking-[0.25em] flex items-center justify-center gap-4 transition-all active:scale-[0.98] shadow-2xl disabled:opacity-20 disabled:pointer-events-none group ${
                  tradeType === 'BUY' 
                    ? 'bg-[#00D09C] text-white hover:bg-[#00b386] shadow-[#00D09C]/10' 
                    : 'bg-red-500 text-white hover:bg-red-600 shadow-red-500/10'
                }`}
              >
                <span>Authorize {tradeType === 'BUY' ? 'Purchase' : 'Disposal'}</span>
                <ArrowRight size={20} strokeWidth={3} className="group-hover:translate-x-1 transition-transform" />
              </button>
              <div className="flex items-center justify-center gap-3 text-[10px] font-black text-[#94a3b8] uppercase tracking-[0.2em]">
                <ShieldCheck size={16} className="text-[#00D09C]" />
                Encrypted Settlement Execution
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

export default TradeModal;
