import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useMemo,
  ReactNode,
} from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Subscription, Currency, ExchangeRates } from '../types';
import { useAuth } from './AuthContext';
import {
  fetchSubscriptions,
  createSubscription,
  updateSubscription as updateSubscriptionService,
  deleteSubscriptionById,
  toggleSubscriptionStatus as toggleSubscriptionStatusService,
} from '../services/subscriptionService';
import {
  fetchExchangeRates,
  convertCurrency,
  FALLBACK_RATES,
} from '../services/currencyService';

const CURRENCY_PREF_KEY = '@abonelik_currency_pref';

interface SubscriptionContextType {
  subscriptions: Subscription[];
  addSubscription: (sub: Omit<Subscription, 'id'>) => void;
  deleteSubscription: (id: string) => void;
  updateSubscription: (id: string, updates: Partial<Omit<Subscription, 'id'>>) => void;
  toggleSubscriptionStatus: (id: string) => void;
  isLoading: boolean;
  selectedCurrency: Currency;
  setSelectedCurrency: (currency: Currency) => void;
  exchangeRates: ExchangeRates;
  convertAmount: (amount: number, from: Currency, to: Currency) => number;
  totalMonthlyExpense: number;
  refreshSubscriptions: () => Promise<void>;
}

const SubscriptionContext = createContext<SubscriptionContextType | undefined>(undefined);

interface SubscriptionProviderProps {
  children: ReactNode;
}

export const SubscriptionProvider: React.FC<SubscriptionProviderProps> = ({ children }) => {
  const { user } = useAuth();
  const [subscriptions, setSubscriptions] = useState<Subscription[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [selectedCurrency, setSelectedCurrencyState] = useState<Currency>('TRY');
  const [exchangeRates, setExchangeRates] = useState<ExchangeRates>(FALLBACK_RATES);

  const loadData = useCallback(async (): Promise<void> => {
    setIsLoading(true);
    try {
      const [subs, rates, prefCurrency] = await Promise.all([
        fetchSubscriptions(user?.uid),
        fetchExchangeRates(),
        AsyncStorage.getItem(CURRENCY_PREF_KEY),
      ]);

      setSubscriptions(subs);
      setExchangeRates(rates);
      if (prefCurrency === 'TRY' || prefCurrency === 'USD' || prefCurrency === 'EUR') {
        setSelectedCurrencyState(prefCurrency);
      }
    } catch {
      // Hata durumunda güvenli yerel state korunur
    } finally {
      setIsLoading(false);
    }
  }, [user?.uid]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const setSelectedCurrency = (currency: Currency): void => {
    setSelectedCurrencyState(currency);
    AsyncStorage.setItem(CURRENCY_PREF_KEY, currency).catch(() => {});
  };

  const addSubscription = (sub: Omit<Subscription, 'id'>): void => {
    const tempId = `temp_${Date.now()}`;
    const optimisticSub: Subscription = {
      ...sub,
      id: tempId,
      isActive: sub.isActive !== undefined ? sub.isActive : true,
      userId: user?.uid || 'guest',
    };

    setSubscriptions((prev) => [optimisticSub, ...prev]);

    createSubscription(sub, user?.uid)
      .then((savedSub) => {
        setSubscriptions((prev) =>
          prev.map((item) => (item.id === tempId ? savedSub : item))
        );
      })
      .catch(() => {
        // Hata durumunda geri al
        setSubscriptions((prev) => prev.filter((item) => item.id !== tempId));
      });
  };

  const deleteSubscription = (id: string): void => {
    const previous = [...subscriptions];
    setSubscriptions((prev) => prev.filter((item) => item.id !== id));

    deleteSubscriptionById(id, user?.uid).catch(() => {
      setSubscriptions(previous);
    });
  };

  const updateSubscription = (
    id: string,
    updates: Partial<Omit<Subscription, 'id'>>
  ): void => {
    const previous = [...subscriptions];
    setSubscriptions((prev) =>
      prev.map((item) => (item.id === id ? { ...item, ...updates } : item))
    );

    updateSubscriptionService(id, updates, user?.uid).catch(() => {
      setSubscriptions(previous);
    });
  };

  const toggleSubscriptionStatus = (id: string): void => {
    const previous = [...subscriptions];
    setSubscriptions((prev) =>
      prev.map((item) => (item.id === id ? { ...item, isActive: !item.isActive } : item))
    );

    toggleSubscriptionStatusService(id, user?.uid).catch(() => {
      setSubscriptions(previous);
    });
  };

  const convertAmount = useCallback(
    (amount: number, from: Currency, to: Currency): number => {
      return convertCurrency(amount, from, to, exchangeRates);
    },
    [exchangeRates]
  );

  const totalMonthlyExpense = useMemo((): number => {
    return subscriptions
      .filter((s) => s.isActive)
      .reduce((sum, item) => {
        const monthlyAmount =
          item.billingCycle === 'yearly' ? item.amount / 12 : item.amount;
        const converted = convertAmount(monthlyAmount, item.currency, selectedCurrency);
        return sum + converted;
      }, 0);
  }, [subscriptions, selectedCurrency, convertAmount]);

  return (
    <SubscriptionContext.Provider
      value={{
        subscriptions,
        addSubscription,
        deleteSubscription,
        updateSubscription,
        toggleSubscriptionStatus,
        isLoading,
        selectedCurrency,
        setSelectedCurrency,
        exchangeRates,
        convertAmount,
        totalMonthlyExpense,
        refreshSubscriptions: loadData,
      }}
    >
      {children}
    </SubscriptionContext.Provider>
  );
};

export const useSubscriptions = (): SubscriptionContextType => {
  const context = useContext(SubscriptionContext);
  if (!context) {
    throw new Error('useSubscriptions must be used within a SubscriptionProvider');
  }
  return context;
};
