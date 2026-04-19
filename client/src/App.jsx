import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Navbar from './components/Navbar';
import Dashboard from './components/Dashboard';
import Market from './components/Market';
import Portfolio from './components/Portfolio';
import Transactions from './components/Transactions';
import Wallet from './components/Wallet';
import TradeModal from './components/TradeModal';
import Login from './components/Login';
import Signup from './components/Signup';
import { getStocks, getPortfolio, getTransactions, addFunds, withdrawFunds, executeTrade, undoLastTrade } from './services/api';
import { motion, AnimatePresence } from 'framer-motion';
import { TrendingUp, Loader2 } from 'lucide-react';

const MainApp = () => {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [stocks, setStocks] = useState([]);
  const [user, setUser] = useState(null);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const { user: authUser } = useAuth();
  
  // Trade Modal State
  const [isTradeModalOpen, setIsTradeModalOpen] = useState(false);
  const [selectedStock, setSelectedStock] = useState(null);
  const [tradeType, setTradeType] = useState('BUY');
  const [undoing, setUndoing] = useState(false);

  const fetchData = async () => {
    if (!authUser) return;
    try {
      const [stocksRes, portfolioRes, txRes] = await Promise.all([
        getStocks(),
        getPortfolio(),
        getTransactions()
      ]);
      setStocks(stocksRes.data);
      setUser(portfolioRes.data);
      setTransactions(txRes.data);
    } catch (err) {
      console.error('Error fetching data:', err);
    } finally {
      if (loading) setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 4000);
    return () => clearInterval(interval);
  }, [authUser]);

  const handleUpdateBalance = async (type, amount) => {
    try {
      if (type === 'DEPOSIT') {
        await addFunds(amount);
      } else {
        await withdrawFunds(amount);
      }
      await fetchData();
    } catch (err) {
      console.error('Balance update failed:', err.response?.data?.error || err.message);
      alert(err.response?.data?.error || 'Balance update failed');
    }
  };

  const handleOpenTrade = (type, stock) => {
    setTradeType(type);
    if (type === 'SELL') {
      const owned = (user?.holdings || []).find((h) => h.symbol === stock.symbol)?.quantity || 0;
      setSelectedStock({ ...stock, ownedQuantity: owned });
    } else {
      setSelectedStock(stock);
    }
    setIsTradeModalOpen(true);
  };

  const handleConfirmTrade = async (qty) => {
    try {
      await executeTrade({
        type: tradeType,
        symbol: selectedStock.symbol,
        quantity: qty,
        price: selectedStock.currentPrice
      });
      setIsTradeModalOpen(false);
      await fetchData();
    } catch (err) {
      console.error('Trade execution failed:', err.response?.data?.error || err.message);
      alert(err.response?.data?.error || 'Trade execution failed');
    }
  };

  const handleUndo = async () => {
    setUndoing(true);
    try {
      await undoLastTrade();
      await fetchData();
    } catch (err) {
      console.error('Nothing to undo');
    } finally {
      setUndoing(false);
    }
  };

  if (loading || !user) {
    return (
      <div className="h-screen w-full flex flex-col items-center justify-center bg-[#0a0b10]">
        <div className="relative">
          <div className="w-24 h-24 border-4 border-cyan-500/10 border-t-cyan-500 rounded-full animate-spin"></div>
          <TrendingUp className="absolute inset-0 m-auto text-cyan-400" size={32} />
        </div>
        <h2 className="mt-8 text-2xl font-black gradient-text tracking-tighter uppercase">Capitally Engine</h2>
        <p className="mt-2 text-slate-500 font-bold text-sm tracking-widest uppercase animate-pulse">Initializing Gateways...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen w-full text-slate-200 bg-[#f6f9fe]">
      <Navbar activeTab={activeTab} setActiveTab={setActiveTab} />
      
      <main className="w-full py-8 md:py-10 lg:py-12 pb-28">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.3, ease: 'easeOut' }}
          >
            {activeTab === 'dashboard' && (
              <Dashboard user={user} stocks={stocks} transactions={transactions} />
            )}
            
            {activeTab === 'market' && (
              <Market stocks={stocks} onTrade={handleOpenTrade} />
            )}
            
            {activeTab === 'portfolio' && (
              <Portfolio user={user} stocks={stocks} onUndo={handleUndo} undoing={undoing} onTrade={handleOpenTrade} />
            )}
            
            {activeTab === 'transactions' && (
              <Transactions transactions={transactions} onUndo={handleUndo} undoing={undoing} currentBalance={user.walletBalance} />
            )}
            
            {activeTab === 'wallet' && (
              <Wallet user={user} onUpdateBalance={handleUpdateBalance} />
            )}
          </motion.div>
        </AnimatePresence>
      </main>

      <TradeModal 
        isOpen={isTradeModalOpen}
        onClose={() => setIsTradeModalOpen(false)}
        tradeType={tradeType}
        stock={selectedStock}
        userBalance={user.walletBalance}
        onConfirm={handleConfirmTrade}
      />

      <footer className="fixed bottom-0 left-0 right-0 p-4 pointer-events-none z-50">
        <div className="app-shell flex justify-end pointer-events-auto">
          <div className="glass-panel px-6 py-3 border-cyan-500/30 flex items-center gap-4 bg-cyan-900/20 backdrop-blur-md shadow-2xl">
            <div className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse"></div>
            <span className="text-xs font-black uppercase tracking-widest text-cyan-400">Sync Live</span>
            <div className="h-4 w-px bg-white/10 mx-2"></div>
            <span className="text-sm font-bold text-white uppercase tracking-tighter">
              AUM: ₹{((user.analytics?.totalHoldingsValue || 0) + user.walletBalance).toLocaleString(undefined, { maximumFractionDigits: 0 })}
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
};

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route 
            path="/*" 
            element={
              <ProtectedRoute>
                <MainApp />
              </ProtectedRoute>
            } 
          />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
