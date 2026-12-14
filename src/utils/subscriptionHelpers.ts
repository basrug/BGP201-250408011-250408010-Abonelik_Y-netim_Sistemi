import React from 'react';
import { Ionicons } from '@expo/vector-icons';
import { Currency, Subscription, SubscriptionCategory } from '../types';
import { Theme } from '../context/ThemeContext';

export type IoniconsName = React.ComponentProps<typeof Ionicons>['name'];

export interface CategoryMeta {
  icon: IoniconsName;
  color: string;
}

export interface DueBadgeMeta {
  label: string;
  color: string;
  isOverdue: boolean;
}

export interface ServiceTemplate {
  name: string;
  category: SubscriptionCategory;
  icon: IoniconsName;
}

export const SERVICE_TEMPLATES: ServiceTemplate[] = [
  { name: 'Netflix', category: 'Eğlence', icon: 'film-outline' },
  { name: 'Spotify', category: 'Eğlence', icon: 'musical-notes-outline' },
  { name: 'YouTube Premium', category: 'Eğlence', icon: 'logo-youtube' },
  { name: 'iCloud+', category: 'Yazılım', icon: 'cloud-outline' },
  { name: 'ChatGPT', category: 'Yazılım', icon: 'sparkles-outline' },
  { name: 'GitHub Copilot', category: 'Yazılım', icon: 'code-slash-outline' },
  { name: 'Ev İnterneti', category: 'Fatura', icon: 'wifi-outline' },
  { name: 'Udemy', category: 'Eğitim', icon: 'school-outline' },
];

export function formatMoney(amount: number, currency: Currency): string {
  const safeValue = Number.isFinite(amount) ? amount : 0;
  const isNegative = safeValue < 0;
  const fixed = Math.abs(safeValue).toFixed(2);
  const [integerPart, decimalPart] = fixed.split('.');

  const useTurkishSeparators = currency === 'TRY';
  const thousandSep = useTurkishSeparators ? '.' : ',';
  const decimalSep = useTurkishSeparators ? ',' : '.';
  const groupedInteger = integerPart.replace(/\B(?=(\d{3})+(?!\d))/g, thousandSep);
  const formattedNumber = `${isNegative ? '-' : ''}${groupedInteger}${decimalSep}${decimalPart}`;

  switch (currency) {
    case 'TRY':
      return `₺${formattedNumber}`;
    case 'USD':
      return `$${formattedNumber}`;
    case 'EUR':
      return `€${formattedNumber}`;
    default:
      return `${formattedNumber} ${currency}`;
  }
}

export function getCategoryMeta(
  category: SubscriptionCategory,
  theme: Theme
): CategoryMeta {
  switch (category) {
    case 'Eğlence':
      return { icon: 'film-outline', color: theme.primary };
    case 'Yazılım':
      return { icon: 'code-slash-outline', color: theme.success };
    case 'Fatura':
      return { icon: 'receipt-outline', color: theme.warning };
    case 'Eğitim':
      return { icon: 'school-outline', color: theme.error };
    case 'Diğer':
    default:
      return { icon: 'apps-outline', color: theme.textSecondary };
  }
}

export function getDueBadgeMeta(daysRemaining: number, theme: Theme): DueBadgeMeta {
  if (daysRemaining < 0) {
    return { label: 'Gecikti', color: theme.error, isOverdue: true };
  }
  if (daysRemaining === 0) {
    return { label: 'Bugün', color: theme.error, isOverdue: false };
  }
  if (daysRemaining === 1) {
    return { label: 'Yarın', color: theme.warning, isOverdue: false };
  }
  if (daysRemaining <= 3) {
    return {
      label: `${daysRemaining} gün kaldı`,
      color: theme.warning,
      isOverdue: false,
    };
  }
  return {
    label: `${daysRemaining} gün kaldı`,
    color: theme.primary,
    isOverdue: false,
  };
}

export function getMonthlyEquivalent(sub: Subscription): number {
  return sub.billingCycle === 'yearly' ? sub.amount / 12 : sub.amount;
}

export function getAnnualEquivalent(sub: Subscription): number {
  return sub.billingCycle === 'yearly' ? sub.amount : sub.amount * 12;
}

export function formatShortDate(date: Date): string {
  return date.toLocaleDateString('tr-TR', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function estimatePaidCycles(sub: Subscription, paidCount: number): number {
  const todayDay = new Date().getDate();
  const initialCycle = sub.paymentDay <= todayDay ? 1 : 0;
  return Math.max(1, initialCycle + paidCount);
}
