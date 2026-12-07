import { useState, useEffect, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { BillingCycle, Subscription } from '../types';

const PAYMENT_SCHEDULE_KEY = '@abonelik_payment_schedule';

export interface PaymentOverride {
  nextDateIso: string;
  paymentDay: number;
  billingCycle: BillingCycle;
  paidCount: number;
}

export type PaymentScheduleMap = Record<string, PaymentOverride>;

type ScheduleListener = (next: PaymentScheduleMap) => void;
const listeners = new Set<ScheduleListener>();
let memorySchedule: PaymentScheduleMap | null = null;

function notifyListeners(next: PaymentScheduleMap): void {
  memorySchedule = next;
  listeners.forEach((listener) => listener(next));
}

export function clampDayToMonth(year: number, month: number, day: number): Date {
  const lastDay = new Date(year, month + 1, 0).getDate();
  const safeDay = Math.min(Math.max(1, day), lastDay);
  const result = new Date(year, month, safeDay);
  result.setHours(0, 0, 0, 0);
  return result;
}

export function getEffectiveNextPaymentDate(
  sub: Subscription,
  schedule: PaymentScheduleMap
): Date {
  const override = schedule[sub.id];
  if (
    override &&
    override.paymentDay === sub.paymentDay &&
    override.billingCycle === sub.billingCycle
  ) {
    const parsed = new Date(override.nextDateIso);
    if (!Number.isNaN(parsed.getTime())) {
      parsed.setHours(0, 0, 0, 0);
      return parsed;
    }
  }

  const today = new Date();
  return clampDayToMonth(today.getFullYear(), today.getMonth(), sub.paymentDay);
}

export function getDaysUntilDate(targetDate: Date): number {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const target = new Date(targetDate);
  target.setHours(0, 0, 0, 0);
  return Math.round((target.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
}

export function advanceDateByBillingCycle(
  currentDate: Date,
  paymentDay: number,
  billingCycle: BillingCycle
): Date {
  if (billingCycle === 'yearly') {
    return clampDayToMonth(
      currentDate.getFullYear() + 1,
      currentDate.getMonth(),
      paymentDay
    );
  }
  return clampDayToMonth(
    currentDate.getFullYear(),
    currentDate.getMonth() + 1,
    paymentDay
  );
}

async function loadScheduleFromStorage(): Promise<PaymentScheduleMap> {
  if (memorySchedule !== null) {
    return memorySchedule;
  }
  try {
    const raw = await AsyncStorage.getItem(PAYMENT_SCHEDULE_KEY);
    if (raw) {
      const parsed: PaymentScheduleMap = JSON.parse(raw);
      memorySchedule = parsed;
      return parsed;
    }
  } catch {
    // Önbellek okuma hatasında boş takvim ile devam et
  }
  memorySchedule = {};
  return {};
}

export function usePaymentSchedule() {
  const [schedule, setSchedule] = useState<PaymentScheduleMap>(memorySchedule ?? {});

  useEffect(() => {
    let isMounted = true;
    const listener: ScheduleListener = (next) => {
      if (isMounted) {
        setSchedule(next);
      }
    };
    listeners.add(listener);

    loadScheduleFromStorage().then((loaded) => {
      if (isMounted) {
        setSchedule(loaded);
      }
    });

    return () => {
      isMounted = false;
      listeners.delete(listener);
    };
  }, []);

  const markAsPaid = useCallback(
    async (sub: Subscription): Promise<Date> => {
      const baseMap = await loadScheduleFromStorage();
      const currentNext = getEffectiveNextPaymentDate(sub, baseMap);
      const nextDate = advanceDateByBillingCycle(
        currentNext,
        sub.paymentDay,
        sub.billingCycle
      );
      const prevPaidCount = baseMap[sub.id]?.paidCount ?? 0;

      const updated: PaymentScheduleMap = {
        ...baseMap,
        [sub.id]: {
          nextDateIso: nextDate.toISOString(),
          paymentDay: sub.paymentDay,
          billingCycle: sub.billingCycle,
          paidCount: prevPaidCount + 1,
        },
      };

      notifyListeners(updated);
      AsyncStorage.setItem(PAYMENT_SCHEDULE_KEY, JSON.stringify(updated)).catch(() => {});
      return nextDate;
    },
    []
  );

  const getNextDate = useCallback(
    (sub: Subscription): Date => getEffectiveNextPaymentDate(sub, schedule),
    [schedule]
  );

  const getPaidCount = useCallback(
    (subId: string): number => schedule[subId]?.paidCount ?? 0,
    [schedule]
  );

  return {
    schedule,
    markAsPaid,
    getNextDate,
    getPaidCount,
  };
}
