import React, { createContext, useContext, useEffect, useState } from 'react';
import { User } from '../types';
import { api } from '../services/api';

interface AuthContextType {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  login: (email: string, password: string, requiredRole?: string) => Promise<User>;
  demoLogin: (role: string, email?: string) => Promise<User>;
  register: (data: {
    fullName: string;
    email: string;
    phone?: string;
    password: string;
    role?: string;
    ownerSecretKey?: string;
  }) => Promise<User>;
  setupOwnerCredentials: (data: {
    fullName: string;
    email: string;
    password: string;
    phone?: string;
    organization?: string;
    coordinatorSecretKey?: string;
    wipeDemoData?: boolean;
  }) => Promise<User>;
  logout: () => void;
  refreshUser: () => Promise<void>;
  updateUserContext: (user: User) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(() => {
    try {
      const raw = localStorage.getItem('skillbridge_user');
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  });
  const [token, setToken] = useState<string | null>(() => localStorage.getItem('skillbridge_token'));
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const fetchCurrentUser = async () => {
    const storedToken = localStorage.getItem('skillbridge_token');
    if (!storedToken) {
      setUser(null);
      setIsLoading(false);
      return;
    }

    try {
      const data = await api.getMe();
      setUser(data.user);
    } catch (err) {
      console.warn('Session expired or invalid, clearing token');
      localStorage.removeItem('skillbridge_token');
      localStorage.removeItem('skillbridge_user');
      setToken(null);
      setUser(null);
    } finally {
      setIsLoading(false);
    }
  };

useEffect(() => {
  fetchCurrentUser();
}, []);

const login = async (email: string, password: string, requiredRole?: string): Promise<User> => {
  const data = await api.login({ email, password, requiredRole });
  localStorage.setItem('skillbridge_token', data.token);
  localStorage.setItem('skillbridge_user', JSON.stringify(data.user));
  setToken(data.token);
  setUser(data.user);
  return data.user;
};

const demoLogin = async (role: string, email?: string): Promise<User> => {
  const data = await api.demoLogin(role, email);
  localStorage.setItem('skillbridge_token', data.token);
  localStorage.setItem('skillbridge_user', JSON.stringify(data.user));
  setToken(data.token);
  setUser(data.user);
  return data.user;
};

const register = async (data: {
  fullName: string;
  email: string;
  phone?: string;
  password: string;
  role?: string;
}): Promise<User> => {
  const res = await api.register(data);
  localStorage.setItem('skillbridge_token', res.token);
  localStorage.setItem('skillbridge_user', JSON.stringify(res.user));
  setToken(res.token);
  setUser(res.user);
  return res.user;
};

const setupOwnerCredentials = async (data: any): Promise<User> => {
  const res = await api.setupOwner(data);
  localStorage.setItem('skillbridge_token', res.token);
  localStorage.setItem('skillbridge_user', JSON.stringify(res.user));
  setToken(res.token);
  setUser(res.user);
  return res.user;
};

const logout = () => {
  localStorage.removeItem('skillbridge_token');
  localStorage.removeItem('skillbridge_user');
  setToken(null);
  setUser(null);
};

const refreshUser = async () => {
  await fetchCurrentUser();
};

const updateUserContext = (updated: User) => {
  setUser(updated);
  localStorage.setItem('skillbridge_user', JSON.stringify(updated));
};

return (
  <AuthContext.Provider
    value={{
      user,
      token,
      isLoading,
      login,
      demoLogin,
      register,
      setupOwnerCredentials,
      logout,
      refreshUser,
      updateUserContext,
    }}
  >
    {children}
  </AuthContext.Provider>
);
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
