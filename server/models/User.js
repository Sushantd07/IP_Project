const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  name: { type: String, default: 'Default User' },
  walletBalance: { type: Number, default: 100000 },
  holdings: [{
    symbol: String,
    quantity: Number,
    avgPrice: Number
  }]
});

module.exports = mongoose.model('User', userSchema);
