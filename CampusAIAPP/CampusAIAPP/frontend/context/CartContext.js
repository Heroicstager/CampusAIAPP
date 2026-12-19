import React, { createContext, useState, useContext, useCallback } from 'react';
import * as api from '../services/api';
import { useAuth } from './AuthContext';

const CartContext = createContext(null);

export const CartProvider = ({ children }) => {
  const { isAuthenticated, logout } = useAuth();
  const [items, setItems] = useState([]);
  const [subtotal, setSubtotal] = useState(0);
  const [loading, setLoading] = useState(false);

  const refreshCart = useCallback(async () => {
    if (!isAuthenticated) {
      setItems([]);
      setSubtotal(0);
      return;
    }
    try {
      setLoading(true);
      const { data } = await api.getCart();
      setItems(data.items || []);
      setSubtotal(data.subtotal || 0);
    } catch (e) {
      if (e.status === 401) {
        await logout();
        return;
      }
      console.log('Cart refresh error', e.message);
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated]);

  const addItem = async (productId, quantity = 1) => {
    if (!isAuthenticated) throw new Error('Please login to add items to cart.');
    const { data } = await api.addToCart(productId, quantity);
    setItems(data.items || []);
    setSubtotal(data.subtotal || 0);
    return data;
  };

  const updateQuantity = async (productId, quantity) => {
    const { data } = await api.updateCartItem(productId, quantity);
    setItems(data.items || []);
    setSubtotal(data.subtotal || 0);
  };

  const removeItem = async (productId) => {
    const { data } = await api.removeFromCart(productId);
    setItems(data.items || []);
    setSubtotal(data.subtotal || 0);
  };

  const clear = async () => {
    await api.clearCart();
    setItems([]);
    setSubtotal(0);
  };

  const itemCount = items.reduce((s, i) => s + (i.quantity || 0), 0);

  return (
    <CartContext.Provider
      value={{
        items,
        subtotal,
        loading,
        itemCount,
        refreshCart,
        addItem,
        updateQuantity,
        removeItem,
        clear,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
};
