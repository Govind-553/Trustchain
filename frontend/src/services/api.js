import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL;

const axiosInstance = axios.create({
  baseURL: API_URL,
});

// Add auth header to every request if token exists
axiosInstance.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const api = {
  // Auth
  login: (walletAddress) => axiosInstance.post('/auth/login', { walletAddress }),
  register: (userData) => axiosInstance.post('/auth/register', userData),

  // Trades
  createTrade: (tradeData) => axiosInstance.post('/trades', tradeData),
  getTrade: (tradeId) => axiosInstance.get(`/trades/${tradeId}`),
  getTradesByUser: (wallet) => axiosInstance.get(`/trades/user/${wallet}`),
  updateTradeStatus: (tradeId, status, txHash) => axiosInstance.patch(`/trades/${tradeId}/status`, { status, txHash }),

  // Users
  getUser: (wallet) => axiosInstance.get(`/users/${wallet}`),
  updateUser: (wallet, data) => axiosInstance.patch(`/users/${wallet}`, data),

  // Disputes
  raiseDispute: (disputeData) => axiosInstance.post('/disputes', disputeData),
  getDispute: (tradeId) => axiosInstance.get(`/disputes/${tradeId}`),
  resolveDispute: (tradeId, resolution) => axiosInstance.patch(`/disputes/${tradeId}/resolve`, { resolution }),

  // AI
  getTrustScore: (wallet) => axiosInstance.get(`/ai/score/${wallet}`),
  checkRisk: (riskData) => axiosInstance.post('/ai/risk', riskData),
};
