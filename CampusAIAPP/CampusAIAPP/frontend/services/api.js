import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_BASE_URL } from '../utils/constants';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 45000,
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use(async (config) => {
  try {
    const token = await AsyncStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  } catch (e) {
    // ignore
  }
  return config;
});

api.interceptors.response.use(
  (res) => res,
  async (error) => {
    const status = error.response?.status;
    const message =
      error.response?.data?.message ||
      error.message ||
      'Something went wrong. Please try again.';

    // Automatically clear stale/expired authentication on a 401.
    // This prevents Cart/Wishlist from repeatedly retrying with an old JWT.
    if (status === 401) {
      try {
        await AsyncStorage.multiRemove(['token', 'user']);
      } catch (storageError) {
        // Ignore storage cleanup errors; the request should still fail cleanly.
      }
    }

    const normalizedError = new Error(message);
    normalizedError.status = status;
    normalizedError.response = error.response;
    return Promise.reject(normalizedError);
  }
);

// Auth
export const register = (data) => api.post('/auth/register', data);
export const login = (data) => api.post('/auth/login', data);
export const getProfile = () => api.get('/auth/profile');

// Products
export const getProducts = (params) => api.get('/products', { params });
export const getProductById = (id) => api.get(`/products/${id}`);
export const getCategories = () => api.get('/products/categories/list');

// Cart
export const getCart = () => api.get('/cart');
export const addToCart = (productId, quantity = 1) =>
  api.post('/cart', { productId, quantity });
export const updateCartItem = (productId, quantity) =>
  api.put('/cart', { productId, quantity });
export const removeFromCart = (productId) => api.delete(`/cart/${productId}`);
export const clearCart = () => api.delete('/cart');

// Wishlist
export const getWishlist = () => api.get('/wishlist');
export const addToWishlist = (productId) => api.post('/wishlist', { productId });
export const removeFromWishlist = (productId) =>
  api.delete(`/wishlist/${productId}`);

// Orders
export const placeOrder = (data) => api.post('/orders', data);
export const getOrders = () => api.get('/orders');

// AI Chat
export const sendChatMessage = (message, conversationHistory = []) =>
  api.post('/chat', { message, conversationHistory });

export default api;
