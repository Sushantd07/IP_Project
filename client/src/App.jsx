import React, { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import Dashboard from './components/Dashboard';
import Market from './components/Market';
import Portfolio from './components/Portfolio';
import Transactions from './components/Transactions';
import WalletView from './components/Wallet';
import TradeModal from './components/TradeModal';
import { getStocks, getPortfolio, getTransactions, addFunds, executeTrade, undoLastTrade } from './services/api';

function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [stocks, setStocks] = useState([]);
  const [user, setUser] = useState(null);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Trade Modal State
  const [isTradeModalOpen, setIsTradeModalOpen] = useState(false);
  const [selectedStock, setSelectedStock] = useState(null);
  const [tradeType, setTradeType] = useState('BUY');
  const [undoing, setUndoing] = useState(false);

  const fetchData = async () => {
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
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 5000); // Polling for live updates
    return () => clearInterval(interval);
  }, []);

  const handleAddFunds = async (amount) => {
    try {
      await addFunds(amount);
      await fetchData();
    } catch (err) {
      alert('Failed to add funds');
    }
  };

  const handleOpenTrade = (type, stock) => {
    setTradeType(type);
    setSelectedStock(stock);
    setIsTradeModalOpen(true);
  };

  const handleConfirmTrade = async (tradeData) => {
    try {
      await executeTrade(tradeData);
      // Data will be refreshed by the interval or manually
      setTimeout(fetchData, 2500); // Trigger refresh after queue delay
    } catch (err) {
      alert('Trade failed');
    }
  };

  const handleUndo = async () => {
    setUndoing(true);
    try {
      await undoLastTrade();
      await fetchData();
    } catch (err) {
      alert('Nothing to undo or error occurred');
    } finally {
      setUndoing(false);
    }
  };

  if (loading || !user) {
    return (
      <div className="h-screen w-full flex flex-col items-center justify-center bg-healthcare-bg">
        <div className="w-16 h-16 border-4 border-healthcare-blue/20 border-t-healthcare-blue rounded-full animate-spin"></div>
        <p className="mt-4 text-healthcare-blue font-semibold animate-pulse">Initializing ICARE Ecosystem...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-healthcare-bg pb-12">
      <Navbar activeTab={activeTab} setActiveTab={setActiveTab} />
      
      <main className="container mx-auto px-4 mt-8">
        {activeTab === 'dashboard' && (
          <Dashboard user={user} stocks={stocks} transactions={transactions} />
        )}
        
        {activeTab === 'market' && (
          <Market stocks={stocks} onTrade={handleOpenTrade} />
        )}
        
        {activeTab === 'portfolio' && (
          <Portfolio user={user} stocks={stocks} onUndo={handleUndo} undoing={undoing} />
        )}
        
        {activeTab === 'transactions' && (
          <Transactions transactions={transactions} onUndo={handleUndo} undoing={undoing} />
        )}

        {activeTab === 'wallet' && (
          <WalletView balance={user.walletBalance} onAddFunds={handleAddFunds} />
        )}
      </main>

      <TradeModal 
        isOpen={isTradeModalOpen}
        onClose={() => setIsTradeModalOpen(false)}
        stock={selectedStock}
        type={tradeType}
        walletBalance={user.walletBalance}
        onConfirm={handleConfirmTrade}
      />
    </div>
  );
}

export default App;
