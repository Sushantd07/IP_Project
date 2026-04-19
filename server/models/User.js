const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  walletBalance: { type: Number, default: 100000 },
  holdings: [{
    symbol: String,
    quantity: Number,
    avgPrice: Number
  }]
});

module.exports = mongoose.model('User', userSchema);
