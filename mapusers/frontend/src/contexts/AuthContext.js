/**
 * Context de autenticação
 * Gerencia estado global do usuário logado
 */

import React, { createContext, useContext, useState, useEffect } from 'react';
import { authAPI } from '../services/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [location, setLocation] = useState(null);
  const [loading, setLoading] = useState(true);

  // Restaura sessão ao carregar app
  useEffect(() => {
    const savedToken = localStorage.getItem('mapusers_token');
    const savedUser = localStorage.getItem('mapusers_user');
    if (savedToken && savedUser) {
      try {
        setUser(JSON.parse(savedUser));
      } catch {}
    }
    setLoading(false);
  }, []);

  const login = async (email, senha) => {
    const { data } = await authAPI.login({ email, senha });
    localStorage.setItem('mapusers_token', data.token);
    localStorage.setItem('mapusers_user', JSON.stringify(data.user));
    setUser(data.user);
    setLocation(data.location);
    return data;
  };

  const register = async (nome, email, senha, telefone) => {
    const { data } = await authAPI.register({ nome, email, senha, telefone: telefone || null });
    localStorage.setItem('mapusers_token', data.token);
    localStorage.setItem('mapusers_user', JSON.stringify(data.user));
    setUser(data.user);
    return data;
  };

  const logout = () => {
    localStorage.removeItem('mapusers_token');
    localStorage.removeItem('mapusers_user');
    setUser(null);
    setLocation(null);
  };

  const updateUser = (updatedUser) => {
    setUser(updatedUser);
    localStorage.setItem('mapusers_user', JSON.stringify(updatedUser));
  };

  return (
    <AuthContext.Provider value={{
      user, location, setLocation, loading,
      login, register, logout, updateUser
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth deve ser usado dentro de AuthProvider');
  return ctx;
};
