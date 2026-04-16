const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const User = require('./models/User');
const Transaction = require('./models/Transaction');
const { Stock, TransactionRecord } = require('./utils/OOPClasses');
const { UndoStack, OrderQueue } = require('./utils/DataStructures');

const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 5000;
const MONGODB_URI = 'mongodb+srv://jhasushant06_db_user:QQI389nRvo0QHI67@cluster0.dp8nucx.mongodb.net/stock_trading';

// Database status middleware
const checkDbConnection = (req, res, next) => {
  if (mongoose.connection.readyState !== 1) {
    return res.status(503).json({ 
      error: 'Database not connected', 
      message: 'The server is currently unable to handle database requests. Please check MongoDB Atlas IP whitelisting.' 
    });
  }
  next();
};

// Initialize Market Stocks
const marketStocks = [
  new Stock('RELIANCE', 'Reliance Industries', 2500),
  new Stock('TCS', 'Tata Consultancy Services', 3400),
  new Stock('HDFC', 'HDFC Bank', 1600),
  new Stock('INFY', 'Infosys', 1500),
  new Stock('ICICIBANK', 'ICICI Bank', 900),
  new Stock('SBI', 'State Bank of India', 600),
  new Stock('AIRTEL', 'Bharti Airtel', 800),
  new Stock('LT', 'Larsen & Toubro', 2300),
];

// In-memory persistent structures for the instance
const undoStack = new UndoStack();
const orderQueue = new OrderQueue();

// Update prices periodically
setInterval(() => {
  marketStocks.forEach(stock => stock.updatePrice());
}, 5000);

// Connect to MongoDB
mongoose.set('bufferCommands', false);
mongoose.connect(MONGODB_URI, {
  serverSelectionTimeoutMS: 5000,
})
  .then(async () => {
    console.log('Connected to MongoDB');
    try {
      // Ensure default user exists
      let user = await User.findOne({ name: 'Default User' });
      if (!user) {
        user = await User.create({ name: 'Default User', walletBalance: 100000, holdings: [] });
        console.log('Default user created');
      }
    } catch (dbErr) {
      console.error('Error during initial DB setup:', dbErr.message);
    }
  })
  .catch(err => {
    console.error('MongoDB connection error:', err.message);
    console.log('Server will continue running, but DB-dependent features might fail.');
  });

// API Routes
app.get('/api/stocks', (req, res) => {
  res.json(marketStocks);
});

app.get('/api/portfolio', checkDbConnection, async (req, res) => {
  const user = await User.findOne({ name: 'Default User' });
  res.json(user);
});

app.get('/api/transactions', checkDbConnection, async (req, res) => {
  const transactions = await Transaction.find().sort({ date: -1 }).limit(50);
  res.json(transactions);
});

app.post('/api/add-funds', checkDbConnection, async (req, res) => {
  const { amount } = req.body;
  if (!amount || amount <= 0) return res.status(400).json({ error: 'Invalid amount' });

  const user = await User.findOneAndUpdate(
    { name: 'Default User' },
    { $inc: { walletBalance: amount } },
    { new: true }
  );

  const tx = new Transaction({ type: 'ADD_FUNDS', totalAmount: amount });
  await tx.save();

  res.json({ message: 'Funds added successfully', balance: user.walletBalance });
});

// Enqueue Trade Logic
app.post('/api/trade', (req, res) => {
  const { type, symbol, quantity, price } = req.body;

  orderQueue.enqueue({ type, symbol, quantity, price }, async (order) => {
    try {
      const user = await User.findOne({ name: 'Default User' });
      const totalCost = order.quantity * order.price;

      if (order.type === 'BUY') {
        if (user.walletBalance < totalCost) throw new Error('Insufficient balance');
        
        user.walletBalance -= totalCost;
        const holdingIndex = user.holdings.findIndex(h => h.symbol === order.symbol);
        
        if (holdingIndex >= 0) {
          const h = user.holdings[holdingIndex];
          const newTotalQuantity = h.quantity + order.quantity;
          h.avgPrice = ((h.avgPrice * h.quantity) + totalCost) / newTotalQuantity;
          h.quantity = newTotalQuantity;
        } else {
          user.holdings.push({ symbol: order.symbol, quantity: order.quantity, avgPrice: order.price });
        }
      } else if (order.type === 'SELL') {
        const holdingIndex = user.holdings.findIndex(h => h.symbol === order.symbol);
        if (holdingIndex < 0 || user.holdings[holdingIndex].quantity < order.quantity) {
          throw new Error('Insufficient stock quantity');
        }

        user.walletBalance += totalCost;
        user.holdings[holdingIndex].quantity -= order.quantity;
        if (user.holdings[holdingIndex].quantity === 0) {
          user.holdings.splice(holdingIndex, 1);
        }
      }

      await user.save();
      
      const tx = new Transaction({
        type: order.type,
        symbol: order.symbol,
        quantity: order.quantity,
        price: order.price,
        totalAmount: totalCost
      });
      await tx.save();

      // Push to undo stack (store enough info to reverse)
      undoStack.push({
        transactionId: tx._id,
        type: order.type,
        symbol: order.symbol,
        quantity: order.quantity,
        price: order.price,
        totalAmount: totalCost
      });

      console.log(`Order executed: ${order.type} ${order.symbol}`);
    } catch (err) {
      console.error(`Order execution failed: ${err.message}`);
    }
  });

  res.json({ message: 'Order submitted to execution queue' });
});

app.post('/api/undo', async (req, res) => {
  const lastAction = undoStack.pop();
  if (!lastAction) return res.status(400).json({ error: 'No actions to undo' });

  try {
    const user = await User.findOne({ name: 'Default User' });
    
    if (lastAction.type === 'BUY') {
      // Reverse BUY: Take stock away, give money back
      const hIdx = user.holdings.findIndex(h => h.symbol === lastAction.symbol);
      if (hIdx >= 0) {
        user.holdings[hIdx].quantity -= lastAction.quantity;
        if (user.holdings[hIdx].quantity <= 0) user.holdings.splice(hIdx, 1);
        user.walletBalance += lastAction.totalAmount;
      }
    } else if (lastAction.type === 'SELL') {
      // Reverse SELL: Give stock back, take money away
      const hIdx = user.holdings.findIndex(h => h.symbol === lastAction.symbol);
      if (hIdx >= 0) {
        user.holdings[hIdx].quantity += lastAction.quantity;
      } else {
        user.holdings.push({ symbol: lastAction.symbol, quantity: lastAction.quantity, avgPrice: lastAction.price });
      }
      user.walletBalance -= lastAction.totalAmount;
    }

    await user.save();
    await Transaction.findByIdAndDelete(lastAction.transactionId);

    res.json({ message: 'Last trade undone successfully', balance: user.walletBalance });
  } catch (err) {
    res.status(500).json({ error: 'Undo failed' });
  }
});

app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
