const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('./models/User');
const DBTransaction = require('./models/Transaction');
const { 
  EquityStock, 
  DividendStock, 
  PortfolioManager, 
  Transaction,
  Investor 
} = require('./utils/OOPClasses');
const { UndoStack, OrderQueue, FinancialAlgorithms } = require('./utils/DataStructures');

const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 5000;
const MONGODB_URI = 'mongodb+srv://jhasushant06_db_user:QQI389nRvo0QHI67@cluster0.dp8nucx.mongodb.net/stock_trading';
const JWT_SECRET = 'capitally_engine_secret_p@ss'; // In production, use env variable
const PIN_REGEX = /^\d{4}$/;

// Auth Middleware
const verifyToken = (req, res, next) => {
  const token = req.headers['authorization'];
  if (!token) return res.status(401).json({ error: 'Access denied' });

  try {
    const verified = jwt.verify(token.split(' ')[1], JWT_SECRET);
    req.user = verified;
    next();
  } catch (err) {
    res.status(400).json({ error: 'Invalid token' });
  }
};

// Database status middleware
const checkDbConnection = (req, res, next) => {
  if (mongoose.connection.readyState !== 1) {
    return res.status(503).json({ 
      error: 'Database not connected', 
      message: 'MongoDB connection is not active.' 
    });
  }
  next();
};

// Initialize Market Stocks using OOP Inheritance
const marketStocks = [
  new EquityStock('RELIANCE', 'Reliance Industries', 2500, 'Energy'),
  new EquityStock('TCS', 'Tata Consultancy Services', 3400, 'Technology'),
  new DividendStock('HDFC', 'HDFC Bank', 1600, 0.02), // 2% dividend
  new EquityStock('INFY', 'Infosys', 1500, 'Technology'),
  new DividendStock('ICICIBANK', 'ICICI Bank', 900, 0.015),
  new EquityStock('SBI', 'State Bank of India', 600, 'Banking'),
  new EquityStock('AIRTEL', 'Bharti Airtel', 800, 'Telecom'),
  new DividendStock('LT', 'Larsen & Toubro', 2300, 0.025),
];

// In-memory advanced structures (scoped by userId)
const userUndoStacks = new Map();
const userOrderQueues = new Map();

const getUndoStack = (userId) => {
  if (!userUndoStacks.has(userId)) userUndoStacks.set(userId, new UndoStack());
  return userUndoStacks.get(userId);
};

const getOrderQueue = (userId) => {
  if (!userOrderQueues.has(userId)) userOrderQueues.set(userId, new OrderQueue());
  return userOrderQueues.get(userId);
};

// Update prices periodically
setInterval(() => {
  marketStocks.forEach(stock => stock.updatePrice());
}, 5000);

// Connect to MongoDB
mongoose.connect(MONGODB_URI, { serverSelectionTimeoutMS: 5000 })
  .then(() => console.log('Connected to MongoDB'))
  .catch(err => console.error('MongoDB error:', err.message));

// --- Auth Routes ---
app.post('/api/auth/register', async (req, res) => {
  try {
    const { name, email, password } = req.body;
    if (!PIN_REGEX.test(String(password || ''))) {
      return res.status(400).json({ error: 'PIN must be exactly 4 digits' });
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) return res.status(400).json({ error: 'Email already exists' });

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = new User({ name, email, password: hashedPassword });
    await user.save();
    
    res.json({ message: 'User registered successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!PIN_REGEX.test(String(password || ''))) {
      return res.status(400).json({ error: 'PIN must be exactly 4 digits' });
    }

    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ error: 'User not found' });

    const validPass = await bcrypt.compare(password, user.password);
    if (!validPass) return res.status(400).json({ error: 'Invalid password' });

    const token = jwt.sign({ id: user._id, name: user.name }, JWT_SECRET, { expiresIn: '1d' });
    res.json({ token, user: { id: user._id, name: user.name, email: user.email } });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// --- API Routes ---
app.get('/api/stocks', (req, res) => {
  const stocksWithHistory = marketStocks.map(s => ({
    ...s,
    currentPrice: s.currentPrice,
    lastPrice: s.history.length > 1 ? s.history[s.history.length - 2].price : s.currentPrice,
    change: s.history.length > 1 ? Number((((s.currentPrice - s.history[s.history.length - 2].price) / s.history[s.history.length - 2].price) * 100).toFixed(2)) : 0
  }));
  res.json(stocksWithHistory);
});

app.get('/api/portfolio', verifyToken, checkDbConnection, async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    
    // Calculate Advanced Analytics using PortfolioManager (Static Methods)
    const diversification = PortfolioManager.analyzeDiversification(user.holdings, marketStocks);
    const riskLevel = PortfolioManager.getRiskLevel(diversification);
    
    // Identify Top/Worst performers (Sorting Algorithms)
    const topPerformer = FinancialAlgorithms.getTopPerformer(user.holdings, marketStocks);
    const worstPerformer = FinancialAlgorithms.getWorstPerformer(user.holdings, marketStocks);
    
    // Sort holdings by value for display
    const sortedHoldings = FinancialAlgorithms.sortByValue(user.holdings, marketStocks);

    const totalHoldingsValue = sortedHoldings.reduce((sum, h) => {
      const stock = marketStocks.find(s => s.symbol === h.symbol);
      return sum + (h.quantity * (stock?.currentPrice || h.avgPrice));
    }, 0);

    const totalInvested = sortedHoldings.reduce((sum, h) => sum + (h.quantity * h.avgPrice), 0);
    const totalProfit = totalHoldingsValue - totalInvested;
    const totalProfitPercentage = totalInvested > 0 ? (totalProfit / totalInvested) * 100 : 0;

    res.json({
      ...user._doc,
      holdings: sortedHoldings,
      analytics: {
        diversification,
        riskLevel,
        topPerformer,
        worstPerformer,
        totalHoldingsValue,
        totalPortfolioValue: totalHoldingsValue,
        totalInvested,
        totalProfit,
        totalProfitPercentage
      }
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/transactions', verifyToken, checkDbConnection, async (req, res) => {
  const transactions = await DBTransaction.find({ userId: req.user.id }).sort({ date: -1 }).limit(50);
  // Demonstrate Sorting Algorithm
  const sortedTx = FinancialAlgorithms.sortByDate(transactions);
  res.json(sortedTx);
});

app.post('/api/add-funds', verifyToken, checkDbConnection, async (req, res) => {
  const { amount } = req.body;
  if (!amount || amount <= 0) return res.status(400).json({ error: 'Invalid amount' });

  const user = await User.findByIdAndUpdate(
    req.user.id,
    { $inc: { walletBalance: amount } },
    { new: true }
  );

  await new DBTransaction({ userId: req.user.id, type: 'ADD_FUNDS', totalAmount: amount, date: new Date() }).save();
  res.json({ balance: user.walletBalance });
});

app.post('/api/withdraw-funds', verifyToken, checkDbConnection, async (req, res) => {
  const { amount } = req.body;
  if (!amount || amount <= 0) return res.status(400).json({ error: 'Invalid amount' });

  const user = await User.findById(req.user.id);
  if (user.walletBalance < amount) return res.status(400).json({ error: 'Insufficient funds' });

  user.walletBalance -= amount;
  await user.save();

  await new DBTransaction({ userId: req.user.id, type: 'WITHDRAW', totalAmount: amount, date: new Date() }).save();
  res.json({ balance: user.walletBalance });
});

// Trade Route with OrderQueue (FIFO)
app.post('/api/trade', verifyToken, async (req, res) => {
  const { type, symbol, quantity, price } = req.body;
  const userId = req.user.id;
  const qty = Number(quantity);
  const px = Number(price);
  
  // Edge Case handling
  if (!['BUY', 'SELL'].includes(type)) return res.status(400).json({ error: 'Invalid trade type' });
  if (!Number.isFinite(qty) || qty <= 0 || !Number.isInteger(qty)) {
    return res.status(400).json({ error: 'Quantity must be a positive whole number' });
  }
  if (!Number.isFinite(px) || px <= 0) return res.status(400).json({ error: 'Invalid price' });
  
  const stock = marketStocks.find(s => s.symbol === symbol);
  if (!stock) return res.status(404).json({ error: 'Stock not found' });

  const orderQueue = getOrderQueue(userId);
  try {
    await orderQueue.enqueue({ type, symbol, quantity: qty, price: px, userId }, async (order) => {
      const user = await User.findById(order.userId);
      const totalCost = order.quantity * order.price;

      if (order.type === 'BUY') {
        if (user.walletBalance < totalCost) throw new Error('Insufficient funds');
        
        user.walletBalance -= totalCost;
        const hIdx = user.holdings.findIndex(h => h.symbol === order.symbol);
        if (hIdx >= 0) {
          const h = user.holdings[hIdx];
          h.avgPrice = ((h.avgPrice * h.quantity) + totalCost) / (h.quantity + order.quantity);
          h.quantity += order.quantity;
        } else {
          user.holdings.push({ symbol: order.symbol, quantity: order.quantity, avgPrice: order.price });
        }
      } else {
        const hIdx = user.holdings.findIndex(h => h.symbol === order.symbol);
        if (hIdx < 0 || user.holdings[hIdx].quantity < order.quantity) {
          throw new Error('Insufficient shares to sell');
        }
        
        user.walletBalance += totalCost;
        user.holdings[hIdx].quantity -= order.quantity;
        if (user.holdings[hIdx].quantity === 0) user.holdings.splice(hIdx, 1);
      }

      await user.save();
      
      const dbTx = new DBTransaction({
        userId: order.userId,
        type: order.type,
        symbol: order.symbol,
        quantity: order.quantity,
        price: order.price,
        totalAmount: totalCost
      });
      await dbTx.save();

      // Push to UndoStack (LIFO)
      const undoStack = getUndoStack(order.userId);
      undoStack.push({
        txId: dbTx._id,
        type: order.type,
        symbol: order.symbol,
        quantity: order.quantity,
        totalAmount: totalCost,
        price: order.price
      });
    });

    res.json({ message: 'Trade executed successfully' });
  } catch (err) {
    const knownErrors = ['Insufficient funds', 'Insufficient shares to sell'];
    if (knownErrors.includes(err.message)) {
      return res.status(400).json({ error: err.message });
    }
    return res.status(500).json({ error: 'Trade execution failed' });
  }
});

// Undo Route using UndoStack (LIFO)
app.post('/api/undo', verifyToken, checkDbConnection, async (req, res) => {
  const userId = req.user.id;
  const undoStack = getUndoStack(userId);
  const lastAction = undoStack.pop();
  if (!lastAction) return res.status(400).json({ error: 'No recent trades to undo' });

  const user = await User.findById(userId);
  
  if (lastAction.type === 'BUY') {
    const hIdx = user.holdings.findIndex(h => h.symbol === lastAction.symbol);
    if (hIdx >= 0) {
      user.holdings[hIdx].quantity -= lastAction.quantity;
      if (user.holdings[hIdx].quantity <= 0) user.holdings.splice(hIdx, 1);
      user.walletBalance += lastAction.totalAmount;
    }
  } else {
    const hIdx = user.holdings.findIndex(h => h.symbol === lastAction.symbol);
    if (hIdx >= 0) user.holdings[hIdx].quantity += lastAction.quantity;
    else user.holdings.push({ symbol: lastAction.symbol, quantity: lastAction.quantity, avgPrice: lastAction.price });
    user.walletBalance -= lastAction.totalAmount;
  }

  await user.save();
  await DBTransaction.findByIdAndDelete(lastAction.txId);
  
  res.json({ message: 'Undo successful', balance: user.walletBalance });
});

app.listen(PORT, () => console.log(`Server started on port ${PORT}`));
