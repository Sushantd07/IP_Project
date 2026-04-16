const mongoose = require('mongoose');

const transactionSchema = new mongoose.Schema({
  type: { type: String, enum: ['BUY', 'SELL', 'ADD_FUNDS'], required: true },
  symbol: { type: String },
  quantity: { type: Number },
  price: { type: Number },
  totalAmount: { type: Number, required: true },
  date: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Transaction', transactionSchema);
