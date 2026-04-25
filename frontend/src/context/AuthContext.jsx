import React, { createContext, useContext, useState, useEffect } from 'react';
import { api } from '../services/api';
import { useWallet } from './WalletContext';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const { address } = useWallet();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (address) {
      handleLogin();
    } else {
      setUser(null);
      localStorage.removeItem('token');
      setLoading(false);
    }
  }, [address]);

  const handleLogin = async () => {
    try {
      const res = await api.login(address);
      setUser(res.data.user);
      localStorage.setItem('token', res.data.token);
    } catch (err) {
      console.error("Auth login failed", err);
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('token');
  };

  return (
    <AuthContext.Provider value={{ user, loading, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
