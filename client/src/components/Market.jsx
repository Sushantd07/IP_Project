import React, { useState } from 'react';
import { Search, ArrowUpDown, TrendingUp, TrendingDown, Info } from 'lucide-react';

const Market = ({ stocks, onTrade }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState('name');
  const [sortOrder, setSortOrder] = useState('asc');

  const filteredStocks = stocks
    .filter(s => s.name.toLowerCase().includes(searchTerm.toLowerCase()) || s.symbol.toLowerCase().includes(searchTerm.toLowerCase()))
    .sort((a, b) => {
      let valA = a[sortBy];
      let valB = b[sortBy];
      if (typeof valA === 'string') {
        valA = valA.toLowerCase();
        valB = valB.toLowerCase();
      }
      if (sortOrder === 'asc') return valA > valB ? 1 : -1;
      return valA < valB ? 1 : -1;
    });

  const toggleSort = (field) => {
    if (sortBy === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(field);
      setSortOrder('asc');
    }
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <h2 className="text-2xl font-bold text-healthcare-blue">Market Overview</h2>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
          <input
            type="text"
            placeholder="Search stocks..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10 pr-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-healthcare-blue/20 w-full md:w-64"
          />
        </div>
      </div>

      <div className="card overflow-hidden !p-0">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-50 border-b border-slate-100">
              <tr>
                <th 
                  className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider cursor-pointer hover:text-healthcare-blue"
                  onClick={() => toggleSort('name')}
                >
                  <div className="flex items-center space-x-1">
                    <span>Company</span>
                    <ArrowUpDown size={14} />
                  </div>
                </th>
                <th 
                  className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider cursor-pointer hover:text-healthcare-blue"
                  onClick={() => toggleSort('currentPrice')}
                >
                  <div className="flex items-center space-x-1">
                    <span>Price</span>
                    <ArrowUpDown size={14} />
                  </div>
                </th>
                <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                  24h Change
                </th>
                <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider text-right">
                  Action
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredStocks.map((stock) => {
                const prevPrice = stock.history[stock.history.length - 2] || stock.currentPrice;
                const change = stock.currentPrice - prevPrice;
                const percent = ((change / prevPrice) * 100).toFixed(2);
                
                return (
                  <tr key={stock.symbol} className="hover:bg-slate-50 transition-colors">
                    <td className="px-6 py-4">
                      <div>
                        <p className="font-bold text-healthcare-blue">{stock.name}</p>
                        <p className="text-xs text-slate-500">{stock.symbol}</p>
                      </div>
                    </td>
                    <td className="px-6 py-4 font-semibold text-slate-700">
                      ₹{stock.currentPrice.toLocaleString()}
                    </td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${change >= 0 ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                        {change >= 0 ? <TrendingUp size={12} className="mr-1" /> : <TrendingDown size={12} className="mr-1" />}
                        {change >= 0 ? '+' : ''}{percent}%
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex justify-end space-x-2">
                        <button 
                          onClick={() => onTrade('BUY', stock)}
                          className="bg-healthcare-blue text-white px-4 py-1.5 rounded-md text-sm font-semibold hover:bg-opacity-90 transition-all shadow-sm"
                        >
                          Buy
                        </button>
                        <button 
                          onClick={() => onTrade('SELL', stock)}
                          className="border border-healthcare-blue text-healthcare-blue px-4 py-1.5 rounded-md text-sm font-semibold hover:bg-healthcare-blue hover:text-white transition-all shadow-sm"
                        >
                          Sell
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {filteredStocks.length === 0 && (
            <div className="py-12 text-center text-slate-400">
              <Info className="mx-auto mb-2 opacity-20" size={48} />
              <p>No stocks found matching your search</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Market;
