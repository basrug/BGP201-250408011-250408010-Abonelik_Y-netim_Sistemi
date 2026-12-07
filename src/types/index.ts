export type Currency = 'TRY' | 'USD' | 'EUR';

export type BillingCycle = 'monthly' | 'yearly';

export type SubscriptionCategory =
  | 'Eğlence'
  | 'Yazılım'
  | 'Fatura'
  | 'Eğitim'
  | 'Diğer';

export interface Subscription {
  id: string;
  name: string;
  amount: number;
  currency: Currency;
  billingCycle: BillingCycle;
  paymentDay: number;
  category: SubscriptionCategory;
  isActive: boolean;
  notes?: string;
  userId?: string;
}

export interface SubscriptionFormData {
  name: string;
  amount: string;
  currency: Currency;
  billingCycle: BillingCycle;
  paymentDay: string;
  category: SubscriptionCategory;
  notes?: string;
}

export interface AuthUser {
  uid: string;
  email: string;
  displayName: string;
  idToken?: string;
  createdAt?: string;
}

export interface UserProfile {
  id: string;
  fullName: string;
  email: string;
  createdAt: string;
}

export interface ExchangeRates {
  TRY: number;
  USD: number;
  EUR: number;
  lastUpdated?: string;
  fetchedAt?: number;
  source?: 'api' | 'cache' | 'fallback';
}

export type ReminderLeadDays = 1 | 3 | 7;

export interface ReminderSettings {
  enabled: boolean;
  daysBefore: ReminderLeadDays;
}

export interface ReminderSyncResult {
  granted: boolean;
  scheduledCount: number;
}

export type ExportFormat = 'summary' | 'csv' | 'json';
