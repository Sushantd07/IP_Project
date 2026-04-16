/**
 * Data Structures for Stock Trading System
 */

// Stack implementation for "Undo" functionality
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

  isEmpty() {
    return this.items.length === 0;
  }
}

// Queue implementation for "Order Execution simulation"
class OrderQueue {
  constructor() {
    this.items = [];
    this.isProcessing = false;
  }

  enqueue(order, callback) {
    this.items.push({ order, callback });
    this.processQueue();
  }

  async processQueue() {
    if (this.isProcessing || this.isEmpty()) return;
    
    this.isProcessing = true;
    const { order, callback } = this.items.shift();
    
    // Simulate real-world network/execution delay
    console.log(`Processing ${order.type} order for ${order.symbol}...`);
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    callback(order);
    
    this.isProcessing = false;
    this.processQueue();
  }

  isEmpty() {
    return this.items.length === 0;
  }
}

module.exports = { UndoStack, OrderQueue };
