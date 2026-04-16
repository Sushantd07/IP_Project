import axios from 'axios';

const API_BASE_URL = 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
});

export const getStocks = () => api.get('/stocks');
export const getPortfolio = () => api.get('/portfolio');
export const getTransactions = () => api.get('/transactions');
export const addFunds = (amount) => api.post('/add-funds', { amount });
export const executeTrade = (tradeData) => api.post('/trade', tradeData);
export const undoLastTrade = () => api.post('/undo');

export default api;
