import React, { createContext, useState, useContext, useCallback } from 'react';
import * as api from '../services/api';
import { useAuth } from './AuthContext';

const WishlistContext = createContext(null);

export const WishlistProvider = ({ children }) => {
  const { isAuthenticated, logout } = useAuth();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);

  const refreshWishlist = useCallback(async () => {
    if (!isAuthenticated) {
      setProducts([]);
      return;
    }
    try {
      setLoading(true);
      const { data } = await api.getWishlist();
      setProducts(data.products || []);
    } catch (e) {
      if (e.status === 401) {
        await logout();
        return;
      }
      console.log('Wishlist refresh error', e.message);
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated]);

  const addItem = async (productId) => {
    if (!isAuthenticated) throw new Error('Please login to use wishlist.');
    const { data } = await api.addToWishlist(productId);
    setProducts(data.products || []);
    return data;
  };

  const removeItem = async (productId) => {
    const { data } = await api.removeFromWishlist(productId);
    setProducts(data.products || []);
  };

  const isInWishlist = (productId) =>
    products.some((p) => p._id === productId || p._id?.toString() === productId?.toString());

  return (
    <WishlistContext.Provider
      value={{
        products,
        loading,
        count: products.length,
        refreshWishlist,
        addItem,
        removeItem,
        isInWishlist,
      }}
    >
      {children}
    </WishlistContext.Provider>
  );
};

export const useWishlist = () => {
  const ctx = useContext(WishlistContext);
  if (!ctx) throw new Error('useWishlist must be used within WishlistProvider');
  return ctx;
};
