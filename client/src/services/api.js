import axios from 'axios';

const API_BASE_URL = 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
});

// Add a request interceptor to include the auth token
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
}, (error) => {
  return Promise.reject(error);
});

export const login = (credentials) => api.post('/auth/login', credentials);
export const register = (userData) => api.post('/auth/register', userData);
export const getStocks = () => api.get('/stocks');
export const getPortfolio = () => api.get('/portfolio');
export const getTransactions = () => api.get('/transactions');
export const addFunds = (amount) => api.post('/add-funds', { amount });
export const withdrawFunds = (amount) => api.post('/withdraw-funds', { amount });
export const executeTrade = (tradeData) => api.post('/trade', tradeData);
export const undoLastTrade = () => api.post('/undo');

export default api;
