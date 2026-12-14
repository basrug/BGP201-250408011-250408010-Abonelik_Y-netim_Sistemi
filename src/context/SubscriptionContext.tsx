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
import {
  Subscription,
  Currency,
  ExchangeRates,
  ReminderLeadDays,
  ReminderSettings,
} from '../types';
import { useAuth } from './AuthContext';
import {
  fetchSubscriptions,
  createSubscription,
  updateSubscription as updateSubscriptionService,
  deleteSubscriptionById,
  toggleSubscriptionStatus as toggleSubscriptionStatusService,
  resetUserSubscriptions,
} from '../services/subscriptionService';
import { fetchExchangeRates, convertCurrency, FALLBACK_RATES } from '../services/currencyService';
import {
  DEFAULT_REMINDER_SETTINGS,
  loadReminderSettings,
  saveReminderSettings,
  scheduleAllSubscriptionReminders,
  cancelAllSubscriptionReminders,
} from '../services/notificationService';

const CURRENCY_PREF_KEY = '@abonelik_currency_pref';

interface SubscriptionContextType {
  subscriptions: Subscription[];
  addSubscription: (sub: Omit<Subscription, 'id'>) => void;
  deleteSubscription: (id: string) => void;
  updateSubscription: (id: string, updates: Partial<Omit<Subscription, 'id'>>) => void;
  toggleSubscriptionStatus: (id: string) => void;
  isLoading: boolean;
  error: string | null;
  clearError: () => void;
  resetAllData: (loadSampleData?: boolean) => Promise<void>;
  selectedCurrency: Currency;
  setSelectedCurrency: (currency: Currency) => void;
  exchangeRates: ExchangeRates;
  convertAmount: (amount: number, from: Currency, to: Currency) => number;
  totalMonthlyExpense: number;
  refreshSubscriptions: () => Promise<void>;
  refreshExchangeRates: () => Promise<ExchangeRates>;
  isRefreshingRates: boolean;
  reminderSettings: ReminderSettings;
  toggleReminders: (enabled: boolean) => Promise<boolean>;
  setReminderDaysBefore: (days: ReminderLeadDays) => Promise<void>;
  scheduledRemindersCount: number;
}

const SubscriptionContext = createContext<SubscriptionContextType | undefined>(undefined);

export const SubscriptionProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  const [subscriptions, setSubscriptions] = useState<Subscription[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedCurrency, setSelectedCurrencyState] = useState<Currency>('TRY');
  const [exchangeRates, setExchangeRates] = useState<ExchangeRates>(FALLBACK_RATES);
  const [isRefreshingRates, setIsRefreshingRates] = useState<boolean>(false);
  const [reminderSettings, setReminderSettings] = useState<ReminderSettings>(DEFAULT_REMINDER_SETTINGS);
  const [scheduledRemindersCount, setScheduledRemindersCount] = useState<number>(0);

  const clearError = useCallback((): void => setError(null), []);

  const loadData = useCallback(async (): Promise<void> => {
    setIsLoading(true);
    setError(null);
    try {
      const [subs, rates, prefCurrency, storedReminders] = await Promise.all([
        fetchSubscriptions(user?.uid),
        fetchExchangeRates(false),
        AsyncStorage.getItem(CURRENCY_PREF_KEY),
        loadReminderSettings(),
      ]);
      setSubscriptions(subs);
      setExchangeRates(rates);
      setReminderSettings(storedReminders);
      if (prefCurrency === 'TRY' || prefCurrency === 'USD' || prefCurrency === 'EUR') {
        setSelectedCurrencyState(prefCurrency);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Veriler yüklenirken bir hata oluştu.');
    } finally {
      setIsLoading(false);
    }
  }, [user?.uid]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  useEffect(() => {
    if (isLoading || !user) {
      if (!user) setScheduledRemindersCount(0);
      return;
    }
    if (reminderSettings.enabled) {
      scheduleAllSubscriptionReminders(subscriptions, reminderSettings.daysBefore)
        .then((res) => setScheduledRemindersCount(res.scheduledCount))
        .catch(() => setError('Ödeme hatırlatıcıları güncellenemedi.'));
    }
  }, [subscriptions, reminderSettings.enabled, reminderSettings.daysBefore, isLoading, user]);

  const setSelectedCurrency = (currency: Currency): void => {
    setSelectedCurrencyState(currency);
    AsyncStorage.setItem(CURRENCY_PREF_KEY, currency).catch(() => {
      setError('Para birimi tercihi kaydedilemedi.');
    });
  };

  const refreshExchangeRates = async (): Promise<ExchangeRates> => {
    setIsRefreshingRates(true);
    setError(null);
    try {
      const freshRates = await fetchExchangeRates(true);
      setExchangeRates(freshRates);
      if (freshRates.source !== 'api') {
        setError('Güncel döviz kurlarına ulaşılamadı; çevrimdışı kurlar kullanılıyor.');
      }
      return freshRates;
    } catch {
      setError('Döviz kurları alınırken zaman aşımı veya bağlantı hatası oluştu.');
      return exchangeRates;
    } finally {
      setIsRefreshingRates(false);
    }
  };

  const resetAllData = async (loadSampleData = false): Promise<void> => {
    setError(null);
    try {
      const nextSubscriptions = await resetUserSubscriptions(user?.uid, loadSampleData);
      setSubscriptions(nextSubscriptions);
      if (!loadSampleData) {
        await cancelAllSubscriptionReminders();
        const resetReminders: ReminderSettings = { ...reminderSettings, enabled: false };
        setReminderSettings(resetReminders);
        setScheduledRemindersCount(0);
        await saveReminderSettings(resetReminders);
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Veriler sıfırlanırken bir hata oluştu.';
      setError(message);
      throw new Error(message);
    }
  };

  const toggleReminders = async (enabled: boolean): Promise<boolean> => {
    setError(null);
    if (!enabled) {
      await cancelAllSubscriptionReminders();
      const next: ReminderSettings = { ...reminderSettings, enabled: false };
      setReminderSettings(next);
      setScheduledRemindersCount(0);
      await saveReminderSettings(next);
      return true;
    }
    const result = await scheduleAllSubscriptionReminders(subscriptions, reminderSettings.daysBefore);
    const next: ReminderSettings = { ...reminderSettings, enabled: result.granted };
    setReminderSettings(next);
    setScheduledRemindersCount(result.granted ? result.scheduledCount : 0);
    await saveReminderSettings(next);
    return result.granted;
  };

  const setReminderDaysBefore = async (days: ReminderLeadDays): Promise<void> => {
    const next: ReminderSettings = { ...reminderSettings, daysBefore: days };
    setReminderSettings(next);
    await saveReminderSettings(next);
    if (next.enabled) {
      const result = await scheduleAllSubscriptionReminders(subscriptions, days);
      setScheduledRemindersCount(result.scheduledCount);
    }
  };

  const runOptimisticMutation = (
    nextList: Subscription[],
    serviceTask: Promise<unknown>,
    errorMsg: string
  ): void => {
    setError(null);
    const previous = [...subscriptions];
    setSubscriptions(nextList);
    serviceTask.catch(() => {
      setSubscriptions(previous);
      setError(errorMsg);
    });
  };

  const addSubscription = (sub: Omit<Subscription, 'id'>): void => {
    setError(null);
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
        setSubscriptions((prev) => prev.map((item) => (item.id === tempId ? savedSub : item)));
      })
      .catch(() => {
        setSubscriptions((prev) => prev.filter((item) => item.id !== tempId));
        setError('Abonelik kaydedilemedi. Lütfen tekrar deneyin.');
      });
  };

  const deleteSubscription = (id: string): void => {
    runOptimisticMutation(
      subscriptions.filter((item) => item.id !== id),
      deleteSubscriptionById(id, user?.uid),
      'Abonelik silinirken bir hata oluştu.'
    );
  };

  const updateSubscription = (id: string, updates: Partial<Omit<Subscription, 'id'>>): void => {
    runOptimisticMutation(
      subscriptions.map((item) => (item.id === id ? { ...item, ...updates } : item)),
      updateSubscriptionService(id, updates, user?.uid),
      'Abonelik güncellenirken bir hata oluştu.'
    );
  };

  const toggleSubscriptionStatus = (id: string): void => {
    runOptimisticMutation(
      subscriptions.map((item) => (item.id === id ? { ...item, isActive: !item.isActive } : item)),
      toggleSubscriptionStatusService(id, user?.uid),
      'Abonelik durumu değiştirilemedi.'
    );
  };

  const convertAmount = useCallback(
    (amount: number, from: Currency, to: Currency): number =>
      convertCurrency(amount, from, to, exchangeRates),
    [exchangeRates]
  );

  const totalMonthlyExpense = useMemo((): number => {
    return subscriptions
      .filter((s) => s.isActive)
      .reduce((sum, item) => {
        const monthlyAmount = item.billingCycle === 'yearly' ? item.amount / 12 : item.amount;
        return sum + convertAmount(monthlyAmount, item.currency, selectedCurrency);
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
        error,
        clearError,
        resetAllData,
        selectedCurrency,
        setSelectedCurrency,
        exchangeRates,
        convertAmount,
        totalMonthlyExpense,
        refreshSubscriptions: loadData,
        refreshExchangeRates,
        isRefreshingRates,
        reminderSettings,
        toggleReminders,
        setReminderDaysBefore,
        scheduledRemindersCount,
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
