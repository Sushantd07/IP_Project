import React from 'react';
import { Briefcase, TrendingUp, TrendingDown, Info, RotateCcw } from 'lucide-react';

const Portfolio = ({ user, stocks, onUndo, undoing }) => {
  const holdingsWithPrice = user.holdings.map(holding => {
    const stock = stocks.find(s => s.symbol === holding.symbol);
    const currentPrice = stock ? stock.currentPrice : holding.avgPrice;
    const totalValue = holding.quantity * currentPrice;
    const totalCost = holding.quantity * holding.avgPrice;
    const profitLoss = totalValue - totalCost;
    const plPercentage = ((profitLoss / totalCost) * 100).toFixed(2);
    
    return {
      ...holding,
      currentPrice,
      totalValue,
      profitLoss,
      plPercentage
    };
  });

  const totalPortfolioValue = holdingsWithPrice.reduce((acc, h) => acc + h.totalValue, 0);
  const totalPL = holdingsWithPrice.reduce((acc, h) => acc + h.profitLoss, 0);

  return (
    <div className="space-y-6 animate-fadeIn">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-healthcare-blue">My Portfolio</h2>
          <p className="text-slate-500 text-sm">Managing {user.holdings.length} active holdings</p>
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

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="card bg-healthcare-blue text-white">
          <p className="opacity-80 text-sm">Current Holdings Value</p>
          <h3 className="text-3xl font-bold mt-1">₹{totalPortfolioValue.toLocaleString()}</h3>
        </div>
        <div className={`card ${totalPL >= 0 ? 'bg-green-600' : 'bg-red-600'} text-white`}>
          <p className="opacity-80 text-sm">Total Performance</p>
          <h3 className="text-3xl font-bold mt-1 flex items-center">
            ₹{totalPL.toLocaleString()}
            <span className="ml-3 text-sm font-normal bg-white/20 px-2 py-0.5 rounded-full">
              {totalPL >= 0 ? '+' : ''}{((totalPL / (totalPortfolioValue - totalPL || 1)) * 100).toFixed(2)}%
            </span>
          </h3>
        </div>
      </div>

      <div className="card !p-0 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-50 border-b border-slate-100">
              <tr>
                <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Asset</th>
                <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Quantity</th>
                <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Avg Price</th>
                <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Current</th>
                <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Value</th>
                <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider text-right">Profit/Loss</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {holdingsWithPrice.map((holding) => (
                <tr key={holding.symbol} className="hover:bg-slate-50 transition-colors">
                  <td className="px-6 py-4 font-bold text-healthcare-blue">{holding.symbol}</td>
                  <td className="px-6 py-4 text-slate-700">{holding.quantity}</td>
                  <td className="px-6 py-4 text-slate-700 font-medium">₹{holding.avgPrice.toLocaleString()}</td>
                  <td className="px-6 py-4 text-slate-700 font-medium font-mono text-sm">₹{holding.currentPrice.toLocaleString()}</td>
                  <td className="px-6 py-4 font-bold text-healthcare-blue">₹{holding.totalValue.toLocaleString()}</td>
                  <td className="px-6 py-4 text-right">
                    <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-bold ${holding.profitLoss >= 0 ? 'text-green-600 bg-green-50' : 'text-red-600 bg-red-50'}`}>
                      {holding.profitLoss >= 0 ? '+' : ''}₹{holding.profitLoss.toLocaleString()}
                      <span className="ml-1 text-[10px] opacity-70">({holding.plPercentage}%)</span>
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {holdingsWithPrice.length === 0 && (
            <div className="py-20 text-center">
              <div className="bg-slate-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <Briefcase className="text-slate-300" size={32} />
              </div>
              <h4 className="text-slate-500 font-medium">Your portfolio is empty</h4>
              <p className="text-slate-400 text-sm mt-1">Start by buying stocks from the market</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Portfolio;
