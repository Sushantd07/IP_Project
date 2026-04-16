import React, { useState } from 'react';
import { Wallet, Plus, ArrowRight, DollarSign, ShieldCheck } from 'lucide-react';

const WalletView = ({ balance, onAddFunds }) => {
  const [amount, setAmount] = useState(10000);
  const [loading, setLoading] = useState(false);

  const handleAdd = async () => {
    setLoading(true);
    await onAddFunds(parseFloat(amount));
    setLoading(false);
  };

  return (
    <div className="max-w-4xl mx-auto animate-fadeIn">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="space-y-6">
          <div className="card bg-gradient-to-br from-healthcare-blue to-blue-900 text-white p-8">
            <div className="flex items-center space-x-2 text-blue-200 mb-4">
              <Wallet size={20} />
              <span className="text-sm font-semibold uppercase tracking-wider">Available Funds</span>
            </div>
            <h3 className="text-4xl font-bold">₹{balance.toLocaleString()}</h3>
            <div className="mt-8 flex items-center text-blue-100 text-xs">
              <ShieldCheck size={16} className="mr-1" />
              <span>Funds secured with Institutional Standard Encryption</span>
            </div>
          </div>

          <div className="card">
            <h4 className="text-lg font-bold text-healthcare-blue mb-4">Quick Add Funds</h4>
            <div className="grid grid-cols-3 gap-3">
              {[5000, 10000, 25000, 50000, 100000, 500000].map(val => (
                <button
                  key={val}
                  onClick={() => setAmount(val)}
                  className={`py-2 rounded-lg text-sm font-semibold border-2 transition-all ${
                    amount === val ? 'bg-healthcare-blue text-white border-healthcare-blue' : 'bg-white text-slate-600 border-slate-100 hover:border-healthcare-blue/30'
                  }`}
                >
                  ₹{val.toLocaleString()}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="card flex flex-col justify-between">
          <div>
            <h4 className="text-xl font-bold text-healthcare-blue mb-2">Deposit Capital</h4>
            <p className="text-slate-500 text-sm mb-6">Increase your trading power instantly. No hidden fees for Capitally members.</p>
            
            <div className="space-y-4">
              <div className="relative">
                <div className="absolute left-4 top-1/2 -translate-y-1/2 font-bold text-slate-400">₹</div>
                <input
                  type="number"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-8 pr-4 py-4 text-2xl font-bold text-healthcare-blue focus:outline-none focus:ring-2 focus:ring-healthcare-blue/20"
                />
              </div>
            </div>
          </div>

          <button
            onClick={handleAdd}
            disabled={loading || amount <= 0}
            className="w-full mt-6 bg-healthcare-teal text-white py-4 rounded-xl font-bold text-lg shadow-lg flex items-center justify-center space-x-2 hover:bg-opacity-90 disabled:opacity-50 transition-all"
          >
            {loading ? <span>Processing...</span> : (
              <>
                <Plus size={24} />
                <span>Deposit Funds</span>
              </>
            )}
          </button>
        </div>
      </div>

      <div className="mt-12 bg-white/50 backdrop-blur-sm rounded-2xl p-6 border border-slate-100 flex items-center space-x-6">
        <div className="bg-healthcare-blue/10 p-4 rounded-full text-healthcare-blue">
          <ShieldCheck size={32} />
        </div>
        <div>
          <h5 className="font-bold text-healthcare-blue">Verified & Trusted System</h5>
          <p className="text-sm text-slate-500 max-w-lg">
            This simulation uses secure MongoDB persistence. Real-time updates ensure your portfolio is always balanced and safe.
          </p>
        </div>
      </div>
    </div>
  );
};

export default WalletView;
