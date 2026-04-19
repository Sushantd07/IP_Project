import React, { useState } from 'react';
import { 
  History, RotateCcw
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const Transactions = ({ transactions, onUndo, undoing, currentBalance = 0 }) => {
  const [filter, setFilter] = useState('ALL');
  
  const filteredTransactions = transactions.filter(tx => 
    filter === 'ALL' || 
    (filter === 'WALLET' ? (tx.type === 'ADD_FUNDS' || tx.type === 'WITHDRAW') : tx.type === filter)
  );

  const getCashFlow = (tx) => {
    if (tx.type === 'ADD_FUNDS' || tx.type === 'SELL') return Number(tx.totalAmount || 0);
    return -Number(tx.totalAmount || 0);
  };

  const chronological = [...filteredTransactions].sort((a, b) => new Date(a.date) - new Date(b.date));
  const netFlow = chronological.reduce((sum, tx) => sum + getCashFlow(tx), 0);
  const openingBalance = currentBalance - netFlow;

  let runningBalance = openingBalance;
  const statementRows = chronological.map((tx) => {
    const amount = Number(tx.totalAmount || 0);
    const isCredit = tx.type === 'ADD_FUNDS' || tx.type === 'SELL';
    runningBalance += isCredit ? amount : -amount;

    let particulars = '';
    if (tx.type === 'BUY' || tx.type === 'SELL') {
      const qty = Number(tx.quantity || 0);
      const price = Number(tx.price || 0);
      particulars = `${tx.type} ${tx.symbol || '-'} ${qty > 0 ? `(${qty} @ ₹${price.toLocaleString()})` : ''}`.trim();
    } else if (tx.type === 'ADD_FUNDS') {
      particulars = 'Wallet Deposit';
    } else {
      particulars = 'Wallet Withdrawal';
    }

    return {
      ...tx,
      particulars,
      deposit: isCredit ? amount : 0,
      withdrawal: isCredit ? 0 : amount,
      balance: runningBalance,
    };
  });

  const statementStart = statementRows[0]?.date;
  const statementEnd = statementRows[statementRows.length - 1]?.date;

  return (
    <div className="main-container animate-fade-in">
      <div className="flex flex-col md:flex-row justify-between items-end gap-6 mb-10">
        <div>
          <h1 className="section-title">Statement Timeline</h1>
          <p className="section-subtitle">Ledger format for stocks, deposits, withdrawals, and running cash balance</p>
        </div>
        
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex p-1.5 bg-[#f6f9fe] border border-[#ececec] rounded-2xl">
            {['ALL', 'BUY', 'SELL', 'WALLET'].map((type) => (
              <button
                key={type}
                onClick={() => setFilter(type)}
                className={`px-6 py-2 rounded-xl text-[10px] font-black tracking-widest transition-all ${
                  filter === type 
                    ? 'bg-white text-[#00D09C] shadow-sm border border-[#ececec]' 
                    : 'text-[#94a3b8] hover:text-[#1c1c1c]'
                }`}
              >
                {type}
              </button>
            ))}
          </div>
          <button 
            onClick={onUndo}
            disabled={undoing || transactions.length === 0}
            className="flex items-center gap-3 px-6 py-3 rounded-2xl bg-white border border-[#ececec] font-bold text-xs text-[#7c7c7c] hover:border-red-500 hover:text-red-500 transition-all disabled:opacity-30 shadow-sm"
          >
            <RotateCcw size={14} className={undoing ? 'animate-spin' : ''} />
            <span className="tracking-widest">UNDO LAST</span>
          </button>
        </div>
      </div>

      <div className="pro-card p-6 md:p-8 mb-6">
        <p className="text-[11px] font-black text-[#94a3b8] uppercase tracking-[0.18em] mb-2">Statement Period</p>
        <p className="text-sm font-bold text-[#1c1c1c]">
          {statementStart ? new Date(statementStart).toLocaleDateString() : '-'} to {statementEnd ? new Date(statementEnd).toLocaleDateString() : '-'}
        </p>
        <p className="text-xs font-semibold text-[#7c7c7c] mt-3">
          Opening Balance: ₹{openingBalance.toLocaleString(undefined, { maximumFractionDigits: 2 })}
        </p>
      </div>

      <div className="pro-card overflow-hidden table-shell">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-[#fcfdfe] border-b border-[#ececec]">
              <th className="px-8 py-5 text-[11px] font-bold text-[#7c7c7c] uppercase tracking-widest">Date</th>
              <th className="px-8 py-5 text-[11px] font-bold text-[#7c7c7c] uppercase tracking-widest">Particulars</th>
              <th className="px-8 py-5 text-[11px] font-bold text-[#7c7c7c] uppercase tracking-widest text-right">Deposits</th>
              <th className="px-8 py-5 text-[11px] font-bold text-[#7c7c7c] uppercase tracking-widest text-right">Withdrawals</th>
              <th className="px-8 py-5 text-[11px] font-bold text-[#7c7c7c] uppercase tracking-widest text-right">Balance</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#f0f0f0]">
            {statementRows.map((tx, idx) => (
              <tr key={tx._id || idx} className="hover:bg-[#fcfdfe] transition-all">
                <td className="px-8 py-6">
                  <p className="text-sm font-bold text-[#1c1c1c] mb-0.5">
                    {new Date(tx.date).toLocaleDateString([], { month: 'short', day: '2-digit', year: 'numeric' })}
                  </p>
                  <p className="text-[10px] font-bold text-[#94a3b8] uppercase tracking-widest">
                    {new Date(tx.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </p>
                </td>
                <td className="px-8 py-6">
                  <p className="text-sm font-bold text-[#1c1c1c]">{tx.particulars}</p>
                  <p className="text-[10px] font-bold text-[#94a3b8] uppercase tracking-widest mt-1">Ref: {tx.type}</p>
                </td>
                <td className="px-8 py-6 text-right">
                  <p className="text-sm font-black text-[#00D09C]">
                    {tx.deposit > 0 ? `₹${tx.deposit.toLocaleString(undefined, { maximumFractionDigits: 2 })}` : '-'}
                  </p>
                </td>
                <td className="px-8 py-6 text-right">
                  <p className="text-sm font-black text-red-500">
                    {tx.withdrawal > 0 ? `₹${tx.withdrawal.toLocaleString(undefined, { maximumFractionDigits: 2 })}` : '-'}
                  </p>
                </td>
                <td className="px-8 py-6 text-right">
                  <p className="text-sm font-black text-[#1c1c1c]">₹{tx.balance.toLocaleString(undefined, { maximumFractionDigits: 2 })}</p>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        
        {statementRows.length === 0 && (
          <div className="py-24 text-center">
            <History size={40} className="mx-auto text-[#ececec] mb-4" />
            <p className="text-sm font-bold text-[#94a3b8] uppercase tracking-widest">No activity records</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Transactions;
