import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Notifications from 'expo-notifications';
import {
  ReminderLeadDays,
  ReminderSettings,
  ReminderSyncResult,
  Subscription,
} from '../types';

const REMINDER_SETTINGS_KEY = '@abonelik_reminder_settings';
const REMINDER_CHANNEL_ID = 'payment-reminders';

export const DEFAULT_REMINDER_SETTINGS: ReminderSettings = {
  enabled: false,
  daysBefore: 3,
};

if (Platform.OS !== 'web') {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: true,
      shouldSetBadge: false,
    }),
  });
}

export const loadReminderSettings = async (): Promise<ReminderSettings> => {
  try {
    const raw = await AsyncStorage.getItem(REMINDER_SETTINGS_KEY);
    if (!raw) {
      return DEFAULT_REMINDER_SETTINGS;
    }
    const parsed = JSON.parse(raw) as Partial<ReminderSettings>;
    const validDays: ReminderLeadDays =
      parsed.daysBefore === 1 || parsed.daysBefore === 3 || parsed.daysBefore === 7
        ? parsed.daysBefore
        : 3;

    return {
      enabled: Boolean(parsed.enabled),
      daysBefore: validDays,
    };
  } catch {
    return DEFAULT_REMINDER_SETTINGS;
  }
};

export const saveReminderSettings = async (settings: ReminderSettings): Promise<void> => {
  try {
    await AsyncStorage.setItem(REMINDER_SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    // Depolama hatası sessizce geçilir
  }
};

export const ensureAndroidChannel = async (): Promise<void> => {
  if (Platform.OS !== 'android') {
    return;
  }
  try {
    await Notifications.setNotificationChannelAsync(REMINDER_CHANNEL_ID, {
      name: 'Ödeme Hatırlatıcıları',
      importance: Notifications.AndroidImportance.HIGH,
      vibrationPattern: [0, 250, 250, 250],
      sound: 'default',
    });
  } catch {
    // Kanal oluşturma hatası yutulur
  }
};

export const requestNotificationPermissions = async (): Promise<boolean> => {
  if (Platform.OS === 'web') {
    return false;
  }

  try {
    await ensureAndroidChannel();
    const currentStatus = await Notifications.getPermissionsAsync();
    if (currentStatus.granted) {
      return true;
    }

    const requested = await Notifications.requestPermissionsAsync({
      ios: {
        allowAlert: true,
        allowBadge: true,
        allowSound: true,
      },
    });
    return requested.granted;
  } catch {
    return false;
  }
};

const getDaysInMonth = (year: number, monthIndex: number): number => {
  return new Date(year, monthIndex + 1, 0).getDate();
};

export const calculateNextReminderDate = (
  paymentDay: number,
  daysBefore: ReminderLeadDays
): Date => {
  const now = new Date();
  const safeDay = Math.max(1, Math.min(31, Math.floor(paymentDay)));

  for (let monthOffset = 0; monthOffset <= 2; monthOffset += 1) {
    const targetMonthDate = new Date(now.getFullYear(), now.getMonth() + monthOffset, 1);
    const year = targetMonthDate.getFullYear();
    const month = targetMonthDate.getMonth();
    const maxDay = getDaysInMonth(year, month);
    const actualPaymentDay = Math.min(safeDay, maxDay);

    const reminderDate = new Date(year, month, actualPaymentDay - daysBefore, 9, 0, 0, 0);
    if (reminderDate.getTime() > now.getTime() + 60 * 1000) {
      return reminderDate;
    }
  }

  return new Date(now.getTime() + 24 * 60 * 60 * 1000);
};

export const scheduleSubscriptionReminder = async (
  subscription: Subscription,
  daysBefore: ReminderLeadDays
): Promise<string | null> => {
  if (!subscription.isActive || Platform.OS === 'web') {
    return null;
  }

  try {
    const triggerDate = calculateNextReminderDate(subscription.paymentDay, daysBefore);
    const amountText = `${subscription.amount.toFixed(2)} ${subscription.currency}`;

    const identifier = await Notifications.scheduleNotificationAsync({
      content: {
        title: `Yaklaşan Ödeme: ${subscription.name}`,
        body: `${subscription.name} aboneliğinizin ${amountText} ödemesine ${daysBefore} gün kaldı (Her ayın ${subscription.paymentDay}. günü).`,
        data: {
          subscriptionId: subscription.id,
          paymentDay: subscription.paymentDay,
        },
        sound: 'default',
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DATE,
        date: triggerDate,
        channelId: Platform.OS === 'android' ? REMINDER_CHANNEL_ID : undefined,
      },
    });

    return identifier;
  } catch {
    return null;
  }
};

export const cancelSubscriptionReminder = async (notificationId: string): Promise<void> => {
  if (Platform.OS === 'web' || !notificationId) {
    return;
  }
  try {
    await Notifications.cancelScheduledNotificationAsync(notificationId);
  } catch {
    // İptal hatası sessizce geçilir
  }
};

export const cancelAllSubscriptionReminders = async (): Promise<void> => {
  if (Platform.OS === 'web') {
    return;
  }
  try {
    await Notifications.cancelAllScheduledNotificationsAsync();
  } catch {
    // Toplu iptal hatası sessizce geçilir
  }
};

export const scheduleAllSubscriptionReminders = async (
  subscriptions: Subscription[],
  daysBefore: ReminderLeadDays
): Promise<ReminderSyncResult> => {
  await cancelAllSubscriptionReminders();

  if (Platform.OS === 'web') {
    return { granted: false, scheduledCount: 0 };
  }

  const granted = await requestNotificationPermissions();
  if (!granted) {
    return { granted: false, scheduledCount: 0 };
  }

  const activeSubscriptions = subscriptions.filter((sub) => sub.isActive);
  let scheduledCount = 0;

  for (const subscription of activeSubscriptions) {
    const id = await scheduleSubscriptionReminder(subscription, daysBefore);
    if (id) {
      scheduledCount += 1;
    }
  }

  return { granted: true, scheduledCount };
};

export const getScheduledRemindersCount = async (): Promise<number> => {
  if (Platform.OS === 'web') {
    return 0;
  }
  try {
    const scheduled = await Notifications.getAllScheduledNotificationsAsync();
    return scheduled.length;
  } catch {
    return 0;
  }
};
