/**
 * Data Structures and Algorithms for Stock Portfolio Management
 */

// Stack implementation for "Undo" functionality (LIFO)
class UndoStack {
  constructor() {
    this.items = [];
  }

  push(action) {
    this.items.push(action);
  }

  pop() {
    if (this.isEmpty()) return null;
    return this.items.pop();
  }

  peek() {
    return this.isEmpty() ? null : this.items[this.items.length - 1];
  }

  isEmpty() {
    return this.items.length === 0;
  }

  clear() {
    this.items = [];
  }
}

// Queue implementation for processing buy/sell order requests (FIFO)
class OrderQueue {
  constructor() {
    this.items = [];
    this.isProcessing = false;
  }

  enqueue(order, callback) {
    return new Promise((resolve, reject) => {
      this.items.push({ order, callback, resolve, reject });
      this.processQueue();
    });
  }

  async processQueue() {
    if (this.isProcessing || this.isEmpty()) return;
    
    this.isProcessing = true;
    const { order, callback, resolve, reject } = this.items.shift();
    
    // Simulate real-world execution delay (simulating clearing house)
    console.log(`[Queue] Processing ${order.type} order for ${order.symbol}...`);
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    try {
      await callback(order);
      console.log(`[Queue] Successfully executed ${order.symbol} trade.`);
      resolve();
    } catch (err) {
      console.error(`[Queue] Trade failed: ${err.message}`);
      reject(err);
    }
    
    this.isProcessing = false;
    // Process next in queue
    this.processQueue();
  }

  isEmpty() {
    return this.items.length === 0;
  }
}

// Sorting and Filtering Utilities
class FinancialAlgorithms {
  /**
   * Sort stocks by highest profit (%)
   */
  static sortByProfit(holdings, marketStocks) {
    return [...holdings].sort((a, b) => {
      const stockA = marketStocks.find(s => s.symbol === a.symbol);
      const stockB = marketStocks.find(s => s.symbol === b.symbol);
      
      const profitA = stockA ? ((stockA.currentPrice - a.avgPurchasePrice) / a.avgPurchasePrice) : 0;
      const profitB = stockB ? ((stockB.currentPrice - b.avgPurchasePrice) / b.avgPurchasePrice) : 0;
      
      return profitB - profitA; // Descending
    });
  }

  /**
   * Sort portfolio holdings by current market value
   */
  static sortByValue(holdings, marketStocks) {
    return [...holdings].sort((a, b) => {
      const stockA = marketStocks.find(s => s.symbol === a.symbol);
      const stockB = marketStocks.find(s => s.symbol === b.symbol);
      
      const valueA = a.quantity * (stockA ? stockA.currentPrice : a.avgPurchasePrice);
      const valueB = b.quantity * (stockB ? stockB.currentPrice : b.avgPurchasePrice);
      
      return valueB - valueA; // Descending
    });
  }

  /**
   * Sort transactions by date
   */
  static sortByDate(transactions) {
    return [...transactions].sort((a, b) => new Date(b.date) - new Date(a.date));
  }

  /**
   * Identify Top Performing Asset
   */
  static getTopPerformer(holdings, marketStocks) {
    if (holdings.length === 0) return null;
    return this.sortByProfit(holdings, marketStocks)[0];
  }

  /**
   * Identify Worst Performing Asset
   */
  static getWorstPerformer(holdings, marketStocks) {
    if (holdings.length === 0) return null;
    const sorted = this.sortByProfit(holdings, marketStocks);
    return sorted[sorted.length - 1];
  }
}

module.exports = { UndoStack, OrderQueue, FinancialAlgorithms };
