import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Currency, ExchangeRates, Subscription } from '../types';
import { useTheme } from '../context/ThemeContext';
import { SPACING, FONT_SIZES, BORDER_RADIUS } from '../constants/theme';
import {
  formatMoney,
  getCategoryMeta,
  getMonthlyEquivalent,
} from '../utils/subscriptionHelpers';

export interface AnalyticsCardProps {
  topSubscription: Subscription | null;
  topMonthlyConverted: number;
  monthlyTotal: number;
  yearlyEstimate: number;
  selectedCurrency: Currency;
  exchangeRates: ExchangeRates;
  convertAmount: (amount: number, from: Currency, to: Currency) => number;
  activeCount: number;
}

const BASE_MONTHLY_BUDGET_TRY = 1000;

export const AnalyticsCard: React.FC<AnalyticsCardProps> = ({
  topSubscription,
  topMonthlyConverted,
  monthlyTotal,
  yearlyEstimate,
  selectedCurrency,
  exchangeRates,
  convertAmount,
  activeCount,
}) => {
  const { theme } = useTheme();

  const budgetLimit = convertAmount(BASE_MONTHLY_BUDGET_TRY, 'TRY', selectedCurrency);
  const budgetRatio = budgetLimit > 0 ? Math.min(monthlyTotal / budgetLimit, 1) : 0;
  const budgetPercent = budgetLimit > 0 ? (monthlyTotal / budgetLimit) * 100 : 0;

  const isOverBudget = budgetPercent > 100;
  const isNearBudget = budgetPercent >= 75 && budgetPercent <= 100;
  const trendColor = isOverBudget
    ? theme.error
    : isNearBudget
    ? theme.warning
    : theme.success;

  const trendLabel = isOverBudget
    ? 'Bütçe sınırı aşıldı'
    : isNearBudget
    ? 'Bütçe sınırına yakın'
    : 'Bütçe kontrol altında';

  const topMeta = topSubscription
    ? getCategoryMeta(topSubscription.category, theme)
    : null;

  const usdInTry = exchangeRates.USD > 0 ? (1 / exchangeRates.USD).toFixed(2) : '-';
  const eurInTry = exchangeRates.EUR > 0 ? (1 / exchangeRates.EUR).toFixed(2) : '-';

  return (
    <View
      style={[
        styles.card,
        { backgroundColor: theme.surface, borderColor: theme.border },
      ]}
    >
      {/* En Yüksek Maliyetli Abonelik */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Ionicons name="trophy-outline" size={16} color={theme.primary} />
          <Text style={[styles.sectionTitle, { color: theme.textSecondary }]}>
            En Yüksek Maliyetli Abonelik
          </Text>
        </View>

        {topSubscription && topMeta ? (
          <View style={styles.topRow}>
            <View style={styles.topInfo}>
              <View
                style={[styles.iconBox, { backgroundColor: `${topMeta.color}18` }]}
              >
                <Ionicons name={topMeta.icon} size={18} color={topMeta.color} />
              </View>
              <View style={styles.topTextGroup}>
                <Text
                  style={[styles.topName, { color: theme.text }]}
                  numberOfLines={1}
                  ellipsizeMode="tail"
                >
                  {topSubscription.name}
                </Text>
                <Text style={[styles.topSub, { color: theme.textSecondary }]}>
                  {topSubscription.category} •{' '}
                  {topSubscription.billingCycle === 'yearly' ? 'Yıllık Plan' : 'Aylık Plan'}
                </Text>
              </View>
            </View>

            <View style={styles.topAmountGroup}>
              <Text style={[styles.topAmount, { color: theme.primary }]}>
                {formatMoney(topMonthlyConverted, selectedCurrency)}
              </Text>
              <Text style={[styles.topCycleHint, { color: theme.textSecondary }]}>
                aylık eşdeğer
              </Text>
              {topSubscription.currency !== selectedCurrency && (
                <Text style={[styles.topCycleHint, { color: theme.textSecondary }]}>
                  ({formatMoney(getMonthlyEquivalent(topSubscription), topSubscription.currency)})
                </Text>
              )}
            </View>
          </View>
        ) : (
          <Text style={[styles.emptyHint, { color: theme.textSecondary }]}>
            Aktif abonelik bulunmuyor.
          </Text>
        )}
      </View>

      <View style={[styles.divider, { backgroundColor: theme.border }]} />

      {/* Aylık Bütçe & Harcama Trendi */}
      <View style={styles.section}>
        <View style={styles.trendHeader}>
          <View style={styles.sectionHeader}>
            <Ionicons name="analytics-outline" size={16} color={trendColor} />
            <Text style={[styles.sectionTitle, { color: theme.textSecondary }]}>
              Aylık Bütçe & Harcama Trendi
            </Text>
          </View>
          <View style={[styles.trendBadge, { backgroundColor: `${trendColor}18` }]}>
            <Text style={[styles.trendBadgeText, { color: trendColor }]}>
              %{budgetPercent.toFixed(0)}
            </Text>
          </View>
        </View>

        <View style={[styles.progressTrack, { backgroundColor: theme.border }]}>
          <View
            style={[
              styles.progressFill,
              {
                backgroundColor: trendColor,
                width: `${Math.max(budgetRatio * 100, 3)}%`,
              },
            ]}
          />
        </View>

        <View style={styles.trendFooter}>
          <Text style={[styles.trendStatus, { color: trendColor }]}>{trendLabel}</Text>
          <Text style={[styles.budgetTarget, { color: theme.textSecondary }]}>
            Hedef: {formatMoney(budgetLimit, selectedCurrency)}
          </Text>
        </View>

        <View style={[styles.projectionBox, { backgroundColor: theme.background }]}>
          <Text style={[styles.projectionText, { color: theme.textSecondary }]}>
            {activeCount} aktif abonelik • Yıllık projeksiyon:{' '}
            <Text style={{ color: theme.text, fontWeight: '700' }}>
              {formatMoney(yearlyEstimate, selectedCurrency)}
            </Text>
          </Text>
          <Text style={[styles.ratesText, { color: theme.textSecondary }]}>
            Kur: 1 USD = {usdInTry} ₺ • 1 EUR = {eurInTry} ₺
          </Text>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    borderRadius: BORDER_RADIUS.md,
    borderWidth: 1,
    padding: SPACING.md,
    marginBottom: SPACING.sm,
  },
  section: {
    gap: SPACING.xs,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
  },
  sectionTitle: {
    fontSize: FONT_SIZES.xs,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.4,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: SPACING.xs,
  },
  topInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginRight: SPACING.sm,
  },
  iconBox: {
    width: 36,
    height: 36,
    borderRadius: BORDER_RADIUS.sm,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SPACING.sm,
  },
  topTextGroup: {
    flex: 1,
  },
  topName: {
    fontSize: FONT_SIZES.md,
    fontWeight: '700',
  },
  topSub: {
    fontSize: FONT_SIZES.xs,
    marginTop: 2,
  },
  topAmountGroup: {
    alignItems: 'flex-end',
  },
  topAmount: {
    fontSize: FONT_SIZES.md,
    fontWeight: '800',
  },
  topCycleHint: {
    fontSize: FONT_SIZES.xs,
  },
  emptyHint: {
    fontSize: FONT_SIZES.sm,
    marginTop: SPACING.xs,
  },
  divider: {
    height: 1,
    marginVertical: SPACING.md,
  },
  trendHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  trendBadge: {
    paddingHorizontal: SPACING.sm,
    paddingVertical: 2,
    borderRadius: BORDER_RADIUS.full,
  },
  trendBadgeText: {
    fontSize: FONT_SIZES.xs,
    fontWeight: '700',
  },
  progressTrack: {
    height: 8,
    borderRadius: BORDER_RADIUS.xs,
    overflow: 'hidden',
    marginTop: SPACING.xs,
  },
  progressFill: {
    height: 8,
    borderRadius: BORDER_RADIUS.xs,
  },
  trendFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 2,
  },
  trendStatus: {
    fontSize: FONT_SIZES.xs,
    fontWeight: '700',
  },
  budgetTarget: {
    fontSize: FONT_SIZES.xs,
  },
  projectionBox: {
    marginTop: SPACING.xs,
    padding: SPACING.sm,
    borderRadius: BORDER_RADIUS.sm,
    gap: 2,
  },
  projectionText: {
    fontSize: FONT_SIZES.xs,
  },
  ratesText: {
    fontSize: FONT_SIZES.xs,
    opacity: 0.85,
  },
});
