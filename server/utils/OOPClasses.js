/**
 * OOP Classes for Stock Trading System
 */

class Stock {
  constructor(symbol, name, basePrice) {
    this.symbol = symbol;
    this.name = name;
    this.currentPrice = basePrice;
    this.history = [basePrice];
  }

  // Simulate price fluctuation
  updatePrice() {
    const change = (Math.random() - 0.5) * (this.currentPrice * 0.05);
    this.currentPrice = parseFloat((this.currentPrice + change).toFixed(2));
    this.history.push(this.currentPrice);
    if (this.history.length > 20) this.history.shift();
  }
}

class TransactionRecord {
  constructor(type, symbol, quantity, price) {
    this.type = type; // 'BUY' or 'SELL'
    this.symbol = symbol;
    this.quantity = quantity;
    this.price = price;
    this.totalAmount = quantity * price;
    this.timestamp = new Date();
  }
}

class PortfolioManager {
  constructor(balance = 100000, holdings = []) {
    this.balance = balance;
    this.holdings = holdings; // Array of { symbol, quantity, avgPrice }
  }

  calculateTotalValue(stockPrices) {
    let stockValue = 0;
    this.holdings.forEach(h => {
      const price = stockPrices[h.symbol] || h.avgPrice;
      stockValue += h.quantity * price;
    });
    return this.balance + stockValue;
  }
}

module.exports = { Stock, TransactionRecord, PortfolioManager };
