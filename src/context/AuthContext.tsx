import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { AuthUser } from '../types';
import {
  onAuthStateChanged,
  loginWithEmailPassword,
  registerWithEmailPassword,
  sendPasswordResetEmail,
  logoutUser,
} from '../services/firebase';
import { cancelAllSubscriptionReminders } from '../services/notificationService';

interface AuthContextType {
  user: AuthUser | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (email: string, pass: string) => Promise<void>;
  register: (email: string, pass: string, name: string) => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  logout: () => Promise<void>;
  loginAsDemo: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged((currentUser) => {
      setUser(currentUser);
      setIsLoading(false);
    });

    return () => {
      unsubscribe();
    };
  }, []);

  const login = async (email: string, pass: string): Promise<void> => {
    const loggedInUser = await loginWithEmailPassword(email, pass);
    setUser(loggedInUser);
  };

  const register = async (email: string, pass: string, name: string): Promise<void> => {
    const registeredUser = await registerWithEmailPassword(email, pass, name);
    setUser(registeredUser);
  };

  const resetPassword = async (email: string): Promise<void> => {
    await sendPasswordResetEmail(email);
  };

  const logout = async (): Promise<void> => {
    try {
      await cancelAllSubscriptionReminders();
    } catch {
      // Bildirim temizleme hatası çıkış işlemini engellemez
    }
    await logoutUser();
    setUser(null);
  };

  const loginAsDemo = async (): Promise<void> => {
    await login('demo@abonelik.com', '123456');
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        isAuthenticated: Boolean(user),
        login,
        register,
        resetPassword,
        logout,
        loginAsDemo,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
