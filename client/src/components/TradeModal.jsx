import React, { useState, useEffect } from 'react';
import { X, ShoppingCart, Info, Loader2, CheckCircle2 } from 'lucide-react';

const TradeModal = ({ isOpen, onClose, stock, type, onConfirm, walletBalance }) => {
  const [quantity, setQuantity] = useState(1);
  const [status, setStatus] = useState('idle'); // idle, processing, success

  useEffect(() => {
    if (isOpen) {
      setQuantity(1);
      setStatus('idle');
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const total = quantity * stock.currentPrice;
  const canAfford = type === 'BUY' ? walletBalance >= total : true;

  const handleConfirm = async () => {
    setStatus('processing');
    // The actual order execution delay is handled by the server queue,
    // but we show the processing state here to match the simulation requirement.
    await onConfirm({
      type,
      symbol: stock.symbol,
      quantity: parseInt(quantity),
      price: stock.currentPrice
    });
    
    // Logic to wait for simulated queue (2s)
    setTimeout(() => {
      setStatus('success');
      setTimeout(() => {
        onClose();
      }, 1500);
    }, 2000);
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fadeIn">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden animate-slideUp">
        <div className={`p-4 flex items-center justify-between text-white ${type === 'BUY' ? 'bg-healthcare-blue' : 'bg-healthcare-teal'}`}>
          <div className="flex items-center space-x-2">
            <ShoppingCart size={20} />
            <h3 className="font-bold text-lg">{type === 'BUY' ? 'Buy' : 'Sell'} {stock.symbol}</h3>
          </div>
          <button onClick={onClose} className="hover:bg-white/20 p-1 rounded-full transition-colors">
            <X size={20} />
          </button>
        </div>

        <div className="p-8">
          {status === 'idle' ? (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <span className="text-slate-500 font-medium">Market Price</span>
                <span className="text-xl font-bold text-healthcare-blue">₹{stock.currentPrice.toLocaleString()}</span>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-700">Quantity</label>
                <input
                  type="number"
                  min="1"
                  value={quantity}
                  onChange={(e) => setQuantity(Math.max(1, e.target.value))}
                  className="w-full text-2xl font-bold bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-healthcare-blue/20"
                />
              </div>

              <div className="bg-slate-50 rounded-xl p-4 space-y-2 border border-slate-100">
                <div className="flex justify-between text-sm">
                  <span className="text-slate-500">Order Value</span>
                  <span className="font-bold text-slate-800">₹{total.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-slate-500">Available Wallet</span>
                  <span className={`font-bold ${canAfford ? 'text-slate-800' : 'text-red-500'}`}>
                    ₹{walletBalance.toLocaleString()}
                  </span>
                </div>
              </div>

              {!canAfford && (
                <div className="flex items-center space-x-2 text-red-500 bg-red-50 p-3 rounded-lg text-sm font-medium">
                  <Info size={16} />
                  <span>Not enough funds to complete this purchase.</span>
                </div>
              )}

              <button
                onClick={handleConfirm}
                disabled={!canAfford}
                className={`w-full py-4 rounded-xl font-bold text-lg shadow-lg transition-all ${
                  type === 'BUY' 
                    ? 'bg-healthcare-blue text-white hover:bg-opacity-90 disabled:bg-slate-300' 
                    : 'bg-healthcare-teal text-white hover:bg-opacity-90'
                }`}
              >
                Confirm {type === 'BUY' ? 'Purchase' : 'Sale'}
              </button>
            </div>
          ) : status === 'processing' ? (
            <div className="py-12 flex flex-col items-center space-y-6">
              <div className="relative">
                <div className={`w-20 h-20 rounded-full border-4 ${type === 'BUY' ? 'border-healthcare-blue/10' : 'border-healthcare-teal/10'}`}></div>
                <Loader2 className={`absolute inset-0 m-auto animate-spin ${type === 'BUY' ? 'text-healthcare-blue' : 'text-healthcare-teal'}`} size={40} />
              </div>
              <div className="text-center">
                <h4 className="text-xl font-bold text-slate-800">Processing Order</h4>
                <p className="text-slate-500 mt-2">Order added to simulation queue...</p>
              </div>
            </div>
          ) : (
            <div className="py-12 flex flex-col items-center space-y-6 animate-fadeIn">
              <div className={`w-20 h-20 rounded-full flex items-center justify-center ${type === 'BUY' ? 'bg-healthcare-blue text-white' : 'bg-healthcare-teal text-white'}`}>
                <CheckCircle2 size={40} />
              </div>
              <div className="text-center">
                <h4 className="text-xl font-bold text-slate-800">Order Executed</h4>
                <p className="text-slate-500 mt-2">Transaction successful and recorded.</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default TradeModal;
