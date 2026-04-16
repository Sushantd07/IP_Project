import React from 'react';
import { TrendingUp, TrendingDown, ArrowUpRight, DollarSign, Activity } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const Dashboard = ({ user, stocks, transactions }) => {
  const stockValue = user.holdings.reduce((acc, h) => {
    const s = stocks.find(s => s.symbol === h.symbol);
    return acc + (h.quantity * (s?.currentPrice || h.avgPrice));
  }, 0);

  const totalWealth = user.walletBalance + stockValue;
  const initialWealth = 100000; // Starting balance
  const totalPL = totalWealth - initialWealth;
  const plPercentage = ((totalPL / initialWealth) * 100).toFixed(2);

  // Generate a realistic wealth trend
  const generateChartData = () => {
    const data = [];
    const base = 100000;
    
    // Add 10 "historical" points before current session to show a trend
    for (let i = 10; i > 0; i--) {
      const variation = (Math.random() - 0.5) * 5000;
      data.push({
        name: `T-${i}`,
        value: base + variation
      });
    }

    // Add actual transaction impact if available
    let currentWealthRunning = base;
    transactions.slice().reverse().forEach((tx, idx) => {
      if (tx.type === 'BUY') currentWealthRunning -= tx.totalAmount;
      if (tx.type === 'SELL' || tx.type === 'ADD_FUNDS') currentWealthRunning += tx.totalAmount;
      data.push({
        name: `Act-${idx}`,
        value: currentWealthRunning
      });
    });

    // Add current real wealth as the last point
    data.push({
      name: 'Current',
      value: totalWealth
    });

    return data;
  };

  const chartData = generateChartData();

  return (
    <div className="space-y-8 animate-fadeIn">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="card border-l-4 border-healthcare-blue">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-slate-500 text-sm font-medium">Available Balance</p>
              <h3 className="text-3xl font-bold mt-1">₹{user.walletBalance.toLocaleString()}</h3>
            </div>
            <div className="bg-healthcare-blue/10 p-2 rounded-lg">
              <DollarSign className="text-healthcare-blue" />
            </div>
          </div>
        </div>

        <div className="card border-l-4 border-healthcare-teal">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-slate-500 text-sm font-medium">Portfolio Value</p>
              <h3 className="text-3xl font-bold mt-1">₹{stockValue.toLocaleString()}</h3>
            </div>
            <div className="bg-healthcare-teal/10 p-2 rounded-lg">
              <Activity className="text-healthcare-teal" />
            </div>
          </div>
        </div>

        <div className="card border-l-4 border-slate-300">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-slate-500 text-sm font-medium">Total Profit/Loss</p>
              <div className="flex items-center space-x-2 mt-1">
                <h3 className={`text-3xl font-bold ${totalPL >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                  ₹{totalPL.toLocaleString()}
                </h3>
                <span className={`text-sm font-semibold px-2 py-0.5 rounded-full ${totalPL >= 0 ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                  {totalPL >= 0 ? '+' : ''}{plPercentage}%
                </span>
              </div>
            </div>
            <div className={`p-2 rounded-lg ${totalPL >= 0 ? 'bg-green-50' : 'bg-red-50'}`}>
              {totalPL >= 0 ? <TrendingUp className="text-green-600" /> : <TrendingDown className="text-red-600" />}
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="card">
          <h4 className="text-lg font-bold text-healthcare-blue mb-6">Recent Wealth Activity</h4>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="colorVal" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#003366" stopOpacity={0.15}/>
                    <stop offset="95%" stopColor="#003366" stopOpacity={0.01}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                <XAxis dataKey="name" hide />
                <YAxis hide domain={['auto', 'auto']} />
                <Tooltip 
                  contentStyle={{ 
                    borderRadius: '12px', 
                    border: 'none', 
                    boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)',
                    padding: '12px'
                  }}
                  formatter={(value) => [`₹${value.toLocaleString()}`, 'Portfolio Value']}
                />
                <Area 
                  type="monotone" 
                  dataKey="value" 
                  stroke="#003366" 
                  fillOpacity={1} 
                  fill="url(#colorVal)" 
                  strokeWidth={3}
                  animationDuration={1500}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card">
          <h4 className="text-lg font-bold text-healthcare-blue mb-6">Market Trends</h4>
          <div className="space-y-4">
            {stocks.slice(0, 5).map(stock => {
              const prevPrice = stock.history[stock.history.length - 2] || stock.currentPrice;
              const change = stock.currentPrice - prevPrice;
              const percent = ((change / prevPrice) * 100).toFixed(2);
              
              return (
                <div key={stock.symbol} className="flex items-center justify-between p-3 hover:bg-slate-50 rounded-lg transition-colors">
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 bg-slate-100 rounded-full flex items-center justify-center font-bold text-healthcare-blue text-xs">
                      {stock.symbol.substring(0, 2)}
                    </div>
                    <div>
                      <p className="font-semibold text-healthcare-blue text-sm">{stock.name}</p>
                      <p className="text-xs text-slate-500">{stock.symbol}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-sm">₹{stock.currentPrice.toLocaleString()}</p>
                    <p className={`text-xs flex items-center justify-end ${change >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                      {change >= 0 ? <TrendingUp size={12} className="mr-1" /> : <TrendingDown size={12} className="mr-1" />}
                      {change >= 0 ? '+' : ''}{percent}%
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
          <button className="w-full mt-6 text-sm text-healthcare-blue font-semibold hover:underline flex items-center justify-center">
            View full market <ArrowUpRight size={16} className="ml-1" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
