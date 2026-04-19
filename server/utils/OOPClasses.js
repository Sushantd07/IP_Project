/**
 * OOP Classes for Stock Portfolio Management System
 */

class Transaction {
  constructor(type, symbol, quantity, price) {
    this.id = Transaction.generateId();
    this.type = type; // 'BUY' or 'SELL'
    this.symbol = symbol;
    this.quantity = quantity;
    this.price = price;
    this.totalAmount = quantity * price;
    this.date = new Date();
  }

  static generateId() {
    return 'TX-' + Math.random().toString(36).substr(2, 9).toUpperCase();
  }
}

class Stock {
  #currentPrice;
  constructor(symbol, name, basePrice) {
    this.symbol = symbol;
    this.name = name;
    this.#currentPrice = basePrice;
    this.history = [{ price: basePrice, date: new Date() }];
  }

  get currentPrice() {
    return this.#currentPrice;
  }

  set currentPrice(value) {
    if (value < 0) throw new Error("Price cannot be negative");
    this.#currentPrice = value;
    this.history.push({ price: value, date: new Date() });
    if (this.history.length > 50) this.history.shift();
  }

  // Polymorphic method
  calculateReturns(purchasePrice) {
    return ((this.currentPrice - purchasePrice) / purchasePrice) * 100;
  }

  // Static utility method
  static formatSymbol(symbol) {
    return symbol.toUpperCase().trim();
  }

  // Simulate price fluctuation
  updatePrice() {
    const volatility = 0.02; // 2% max change per tick
    const change = (Math.random() - 0.5) * 2 * volatility * this.currentPrice;
    this.currentPrice = parseFloat((this.currentPrice + change).toFixed(2));
  }
}

class EquityStock extends Stock {
  constructor(symbol, name, basePrice, sector) {
    super(symbol, name, basePrice);
    this.sector = sector;
    this.assetType = 'Equity';
  }

  // Polymorphism example
  calculateReturns(purchasePrice) {
    // Pure capital gain
    return super.calculateReturns(purchasePrice);
  }
}

class DividendStock extends Stock {
  constructor(symbol, name, basePrice, dividendYield) {
    super(symbol, name, basePrice);
    this.dividendYield = dividendYield; // Annual yield as decimal
    this.assetType = 'Dividend';
  }

  // Polymorphism example
  calculateReturns(purchasePrice) {
    // Capital gain + simulated dividend yield (pro-rated)
    const baseReturns = super.calculateReturns(purchasePrice);
    const dividendReturns = (this.dividendYield / 12) * 100; // Monthly dividend approximation
    return baseReturns + dividendReturns;
  }
}

class Portfolio {
  constructor(id, name) {
    this.id = id;
    this.name = name;
    this.holdings = []; // Array of { symbol, quantity, avgPrice, date }
    this.transactions = [];
  }

  addHolding(symbol, quantity, price) {
    const existing = this.holdings.find(h => h.symbol === symbol);
    if (existing) {
      const totalCost = (existing.quantity * existing.avgPrice) + (quantity * price);
      existing.quantity += quantity;
      existing.avgPrice = totalCost / existing.quantity;
    } else {
      this.holdings.push({ 
        symbol, 
        quantity, 
        avgPrice: price, 
        date: new Date() 
      });
    }
    this.transactions.push(new Transaction('BUY', symbol, quantity, price));
  }

  removeHolding(symbol, quantity, price) {
    const existing = this.holdings.find(h => h.symbol === symbol);
    if (!existing || existing.quantity < quantity) {
      throw new Error("Insufficient shares owned");
    }
    
    existing.quantity -= quantity;
    if (existing.quantity === 0) {
      this.holdings = this.holdings.filter(h => h.symbol !== symbol);
    }
    this.transactions.push(new Transaction('SELL', symbol, quantity, price));
  }
}

class Investor {
  constructor(name, initialBalance) {
    this.name = name;
    this.walletBalance = initialBalance;
    this.portfolios = [new Portfolio('P1', 'Primary Portfolio')];
  }

  get totalValue() {
    // This would be calculated by PortfolioManager
    return 0;
  }
}

class PortfolioManager {
  // Static utility for financial calculations
  static calculateROI(initialValue, currentValue) {
    if (initialValue === 0) return 0;
    return ((currentValue - initialValue) / initialValue) * 100;
  }

  static analyzeDiversification(holdings, marketStocks) {
    const distribution = {};
    let totalValue = 0;

    holdings.forEach(h => {
      const stock = marketStocks.find(s => s.symbol === h.symbol);
      const value = h.quantity * (stock ? stock.currentPrice : h.avgPrice);
      const sector = stock?.sector || 'Other';
      distribution[sector] = (distribution[sector] || 0) + value;
      totalValue += value;
    });

    // Convert to percentages
    for (let sector in distribution) {
      distribution[sector] = parseFloat(((distribution[sector] / totalValue) * 100).toFixed(2));
    }

    return distribution;
  }

  static getRiskLevel(diversification) {
    const sectors = Object.keys(diversification).length;
    if (sectors <= 1) return 'High Risk (Concentrated)';
    if (sectors <= 3) return 'Moderate Risk';
    return 'Low Risk (Well Diversified)';
  }

  static simulateGrowth(initialValue, annualReturn, years) {
    const projected = initialValue * Math.pow((1 + annualReturn), years);
    return parseFloat(projected.toFixed(2));
  }
}

module.exports = { 
  Transaction, 
  Stock, 
  EquityStock, 
  DividendStock, 
  Portfolio, 
  Investor, 
  PortfolioManager 
};
