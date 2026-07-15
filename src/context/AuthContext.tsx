import { createContext, useContext, useState, type ReactNode } from 'react';
import * as authApi from '../api/auth';
import type { AuthCredentials } from '../types';

interface AuthContextValue {
  userName: string | null;
  token: string | null;
  isAuthenticated: boolean;
  login: (credentials: AuthCredentials) => Promise<void>;
  signup: (credentials: AuthCredentials) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(() => localStorage.getItem('daybook_token'));
  const [userName, setUserName] = useState<string | null>(() => localStorage.getItem('daybook_user'));

  const login = async (credentials: AuthCredentials) => {
    const res = await authApi.login(credentials);
    localStorage.setItem('daybook_token', res.token);
    localStorage.setItem('daybook_user', res.userName);
    setToken(res.token);
    setUserName(res.userName);
  };

  const signup = async (credentials: AuthCredentials) => {
    await authApi.signup(credentials);
    // Registration succeeded — log the user straight in for a smooth first-run experience.
    await login(credentials);
  };

  const logout = () => {
    localStorage.removeItem('daybook_token');
    localStorage.removeItem('daybook_user');
    setToken(null);
    setUserName(null);
  };

  return (
    <AuthContext.Provider
      value={{ userName, token, isAuthenticated: !!token, login, signup, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within an AuthProvider');
  return ctx;
}
