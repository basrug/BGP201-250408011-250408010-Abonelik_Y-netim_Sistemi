import AsyncStorage from '@react-native-async-storage/async-storage';
import { Subscription } from '../types';

export const INITIAL_MOCK_SUBSCRIPTIONS: Subscription[] = [
  {
    id: '1',
    name: 'Netflix',
    amount: 149.99,
    currency: 'TRY',
    billingCycle: 'monthly',
    paymentDay: 15,
    category: 'Eğlence',
    isActive: true,
  },
  {
    id: '2',
    name: 'Spotify',
    amount: 59.99,
    currency: 'TRY',
    billingCycle: 'monthly',
    paymentDay: 22,
    category: 'Eğlence',
    isActive: true,
  },
  {
    id: '3',
    name: 'GitHub Copilot',
    amount: 10,
    currency: 'USD',
    billingCycle: 'monthly',
    paymentDay: 5,
    category: 'Yazılım',
    isActive: true,
  },
  {
    id: '4',
    name: 'iCloud+',
    amount: 39.99,
    currency: 'TRY',
    billingCycle: 'monthly',
    paymentDay: 1,
    category: 'Yazılım',
    isActive: false,
    notes: 'Geçici olarak durduruldu',
  },
];

const getStorageKey = (userId?: string): string => {
  return `@abonelik_data_${userId ? userId.trim() : 'guest'}`;
};

export const fetchSubscriptions = async (userId?: string): Promise<Subscription[]> => {
  const key = getStorageKey(userId);
  try {
    const raw = await AsyncStorage.getItem(key);
    if (raw === null) {
      // İlk açılışta örnek verileri kullanıcıya tanımla ve kalıcı olarak kaydet
      const initialData = INITIAL_MOCK_SUBSCRIPTIONS.map((s) => ({
        ...s,
        userId: userId || 'guest',
      }));
      await AsyncStorage.setItem(key, JSON.stringify(initialData));
      return initialData;
    }
    const parsed: Subscription[] = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    throw new Error('Abonelik verileri yerel depolamadan okunamadı.');
  }
};

export const resetUserSubscriptions = async (
  userId?: string,
  loadSampleData = false
): Promise<Subscription[]> => {
  const key = getStorageKey(userId);
  const nextData: Subscription[] = loadSampleData
    ? INITIAL_MOCK_SUBSCRIPTIONS.map((item) => ({
        ...item,
        userId: userId || 'guest',
      }))
    : [];

  await AsyncStorage.setItem(key, JSON.stringify(nextData));
  return nextData;
};

export const createSubscription = async (
  subscription: Omit<Subscription, 'id'>,
  userId?: string
): Promise<Subscription> => {
  const key = getStorageKey(userId);
  const current = await fetchSubscriptions(userId);

  const newSub: Subscription = {
    ...subscription,
    id: `sub_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
    isActive: subscription.isActive !== undefined ? subscription.isActive : true,
    userId: userId || 'guest',
  };

  const updated = [newSub, ...current];
  await AsyncStorage.setItem(key, JSON.stringify(updated));
  return newSub;
};

export const updateSubscription = async (
  id: string,
  updates: Partial<Omit<Subscription, 'id'>>,
  userId?: string
): Promise<Subscription> => {
  const key = getStorageKey(userId);
  const current = await fetchSubscriptions(userId);

  let updatedTarget: Subscription | null = null;
  const updatedList = current.map((item) => {
    if (item.id === id) {
      updatedTarget = { ...item, ...updates };
      return updatedTarget;
    }
    return item;
  });

  if (!updatedTarget) {
    throw new Error('Abonelik bulunamadı.');
  }

  await AsyncStorage.setItem(key, JSON.stringify(updatedList));
  return updatedTarget;
};

export const deleteSubscriptionById = async (
  id: string,
  userId?: string
): Promise<boolean> => {
  const key = getStorageKey(userId);
  const current = await fetchSubscriptions(userId);
  const filtered = current.filter((s) => s.id !== id);
  await AsyncStorage.setItem(key, JSON.stringify(filtered));
  return true;
};

export const toggleSubscriptionStatus = async (
  id: string,
  userId?: string
): Promise<Subscription> => {
  const key = getStorageKey(userId);
  const current = await fetchSubscriptions(userId);

  let target: Subscription | null = null;
  const updatedList = current.map((item) => {
    if (item.id === id) {
      target = { ...item, isActive: !item.isActive };
      return target;
    }
    return item;
  });

  if (!target) {
    throw new Error('Abonelik bulunamadı.');
  }

  await AsyncStorage.setItem(key, JSON.stringify(updatedList));
  return target;
};
