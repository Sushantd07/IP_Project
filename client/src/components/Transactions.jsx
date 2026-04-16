import React from 'react';
import { History, ArrowUpRight, ArrowDownRight, PlusCircle, Clock, RotateCcw } from 'lucide-react';

const Transactions = ({ transactions, onUndo, undoing }) => {
  return (
    <div className="space-y-6 animate-fadeIn">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-healthcare-blue">Transaction History</h2>
          <p className="text-slate-500 text-sm flex items-center">
            <Clock size={16} className="mr-1" /> Last 50 activities
          </p>
        </div>
        <button 
          onClick={onUndo}
          disabled={undoing}
          className="flex items-center space-x-2 bg-slate-800 text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-slate-700 disabled:opacity-50 transition-all shadow-md"
        >
          <RotateCcw size={16} className={undoing ? 'animate-spin' : ''} />
          <span>{undoing ? 'Undoing...' : 'Undo Last Trade'}</span>
        </button>
      </div>

      <div className="card !p-0 overflow-hidden">
        <div className="divide-y divide-slate-100">
          {transactions.map((tx) => (
            <div key={tx._id} className="p-4 hover:bg-slate-50 transition-colors flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                  tx.type === 'BUY' ? 'bg-healthcare-blue/10 text-healthcare-blue' : 
                  tx.type === 'SELL' ? 'bg-healthcare-teal/10 text-healthcare-teal' : 'bg-orange-100 text-orange-600'
                }`}>
                  {tx.type === 'BUY' ? <ArrowUpRight size={20} /> : 
                   tx.type === 'SELL' ? <ArrowDownRight size={20} /> : <PlusCircle size={20} />}
                </div>
                <div>
                  <div className="flex items-center space-x-2">
                    <p className="font-bold text-slate-800">{tx.type} {tx.symbol || 'Funds'}</p>
                    <span className="text-[10px] text-slate-400 font-medium px-1.5 py-0.5 border border-slate-100 rounded bg-slate-50">
                      ID: {tx._id.substring(tx._id.length - 6)}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500">
                    {new Date(tx.date).toLocaleDateString()} • {new Date(tx.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </p>
                </div>
              </div>
              <div className="text-right">
                <p className={`font-bold ${tx.type === 'BUY' ? 'text-slate-800' : tx.type === 'SELL' ? 'text-healthcare-teal' : 'text-orange-600'}`}>
                  {tx.type === 'BUY' ? '-' : '+'}₹{tx.totalAmount.toLocaleString()}
                </p>
                {tx.symbol && (
                  <p className="text-[10px] text-slate-400">
                    {tx.quantity} units @ ₹{tx.price.toLocaleString()}
                  </p>
                )}
              </div>
            </div>
          ))}
          {transactions.length === 0 && (
            <div className="py-20 text-center text-slate-400">
              <History size={48} className="mx-auto mb-2 opacity-20" />
              <p>No transactions yet</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Transactions;
