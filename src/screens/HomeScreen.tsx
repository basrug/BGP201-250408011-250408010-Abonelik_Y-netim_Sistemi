import React, { useMemo } from 'react';
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
} from 'react-native';
import { useTheme } from '../context/ThemeContext';
import { useSubscriptions } from '../context/SubscriptionContext';
import { SPACING, FONT_SIZES, BORDER_RADIUS } from '../constants/theme';
import { MainTabScreenProps } from '../navigation/types';
import { Subscription, SubscriptionCategory } from '../types';

// ─── Helper: get next payment date for a subscription ───────────────────────
function getNextPaymentDate(paymentDay: number): Date {
  const today = new Date();
  const year = today.getFullYear();
  const month = today.getMonth();
  let next = new Date(year, month, paymentDay);
  if (next <= today) {
    next = new Date(year, month + 1, paymentDay);
  }
  return next;
}

function daysUntil(date: Date): number {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const target = new Date(date);
  target.setHours(0, 0, 0, 0);
  return Math.round((target.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
}

function daysLabel(days: number): string {
  if (days === 0) return 'Bugün';
  if (days === 1) return 'Yarın';
  return `${days} gün kaldı`;
}

// ─── Category colors (consistent with SubscriptionCard) ─────────────────────
const CATEGORY_COLORS: Record<SubscriptionCategory, string> = {
  Eğlence: '#8338EC',
  Yazılım: '#3A86FF',
  Fatura: '#FB5607',
  Eğitim: '#06D6A0',
  Diğer: '#6C757D',
};

const CURRENCY_SYMBOLS: Record<string, string> = {
  TRY: '₺',
  USD: '$',
  EUR: '€',
};

// ─── Sub-components ──────────────────────────────────────────────────────────
interface SummaryCardProps {
  label: string;
  value: string;
  accentColor: string;
  textColor: string;
  surfaceColor: string;
  borderColor: string;
}

const SummaryCard: React.FC<SummaryCardProps> = ({
  label,
  value,
  accentColor,
  textColor,
  surfaceColor,
  borderColor,
}) => (
  <View
    style={[
      summaryCardStyles.card,
      { backgroundColor: surfaceColor, borderColor },
    ]}
  >
    <View style={[summaryCardStyles.accent, { backgroundColor: `${accentColor}22` }]} />
    <Text style={[summaryCardStyles.label, { color: textColor, opacity: 0.6 }]}>
      {label}
    </Text>
    <Text style={[summaryCardStyles.value, { color: accentColor }]}>{value}</Text>
  </View>
);

const summaryCardStyles = StyleSheet.create({
  card: {
    flex: 1,
    borderRadius: BORDER_RADIUS.md,
    borderWidth: 1,
    padding: SPACING.md,
    marginHorizontal: SPACING.xs,
    overflow: 'hidden',
  },
  accent: {
    position: 'absolute',
    top: -20,
    right: -20,
    width: 70,
    height: 70,
    borderRadius: 35,
  },
  label: {
    fontSize: FONT_SIZES.xs,
    fontWeight: '600',
    marginBottom: SPACING.xs,
  },
  value: {
    fontSize: FONT_SIZES.lg,
    fontWeight: '800',
  },
});

// ─── Main Screen ─────────────────────────────────────────────────────────────
export const HomeScreen: React.FC<MainTabScreenProps<'Home'>> = () => {
  const { theme } = useTheme();
  const { subscriptions } = useSubscriptions();

  const activeSubscriptions = useMemo(
    () => subscriptions.filter((s) => s.isActive),
    [subscriptions]
  );

  // Monthly total (yearly plans divided by 12)
  const monthlyTotal = useMemo(
    () =>
      activeSubscriptions.reduce((sum, s) => {
        const monthly = s.billingCycle === 'yearly' ? s.amount / 12 : s.amount;
        return sum + monthly;
      }, 0),
    [activeSubscriptions]
  );

  const yearlyEstimate = monthlyTotal * 12;

  // Upcoming payments within 7 days
  const upcomingPayments = useMemo(() => {
    return activeSubscriptions
      .map((s) => ({ sub: s, next: getNextPaymentDate(s.paymentDay) }))
      .filter(({ next }) => daysUntil(next) <= 7)
      .sort((a, b) => a.next.getTime() - b.next.getTime());
  }, [activeSubscriptions]);

  // Category breakdown
  const categoryBreakdown = useMemo(() => {
    const totals: Partial<Record<SubscriptionCategory, number>> = {};
    activeSubscriptions.forEach((s) => {
      const monthly = s.billingCycle === 'yearly' ? s.amount / 12 : s.amount;
      totals[s.category] = (totals[s.category] ?? 0) + monthly;
    });
    return Object.entries(totals)
      .map(([cat, amount]) => ({
        category: cat as SubscriptionCategory,
        amount: amount ?? 0,
        percent: monthlyTotal > 0 ? ((amount ?? 0) / monthlyTotal) * 100 : 0,
      }))
      .sort((a, b) => b.amount - a.amount);
  }, [activeSubscriptions, monthlyTotal]);

  return (
    <ScrollView
      style={[styles.screen, { backgroundColor: theme.colors.background }]}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      {/* ── Summary Cards ──────────────────────────── */}
      <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>Özet</Text>
      <View style={styles.summaryRow}>
        <SummaryCard
          label="Aylık Toplam"
          value={`₺${monthlyTotal.toFixed(0)}`}
          accentColor={theme.colors.primary}
          textColor={theme.colors.text}
          surfaceColor={theme.colors.surface}
          borderColor={theme.colors.border}
        />
        <SummaryCard
          label="Yıllık Tahmin"
          value={`₺${yearlyEstimate.toFixed(0)}`}
          accentColor={theme.colors.success}
          textColor={theme.colors.text}
          surfaceColor={theme.colors.surface}
          borderColor={theme.colors.border}
        />
      </View>

      <View style={styles.statRow}>
        <View
          style={[
            styles.statCard,
            { backgroundColor: theme.colors.surface, borderColor: theme.colors.border },
          ]}
        >
          <Text style={[styles.statValue, { color: theme.colors.primary }]}>
            {activeSubscriptions.length}
          </Text>
          <Text style={[styles.statLabel, { color: theme.colors.textSecondary }]}>
            Aktif
          </Text>
        </View>
        <View
          style={[
            styles.statCard,
            { backgroundColor: theme.colors.surface, borderColor: theme.colors.border },
          ]}
        >
          <Text style={[styles.statValue, { color: theme.colors.warning }]}>
            {subscriptions.filter((s) => !s.isActive).length}
          </Text>
          <Text style={[styles.statLabel, { color: theme.colors.textSecondary }]}>
            Pasif
          </Text>
        </View>
        <View
          style={[
            styles.statCard,
            { backgroundColor: theme.colors.surface, borderColor: theme.colors.border },
          ]}
        >
          <Text style={[styles.statValue, { color: theme.colors.error }]}>
            {upcomingPayments.length}
          </Text>
          <Text style={[styles.statLabel, { color: theme.colors.textSecondary }]}>
            Yaklaşan
          </Text>
        </View>
      </View>

      {/* ── Upcoming Payments ──────────────────────── */}
      {upcomingPayments.length > 0 && (
        <>
          <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>
            Yaklaşan Ödemeler
          </Text>
          <View
            style={[
              styles.card,
              { backgroundColor: theme.colors.surface, borderColor: theme.colors.border },
            ]}
          >
            {upcomingPayments.map(({ sub, next }, index) => {
              const days = daysUntil(next);
              const catColor = CATEGORY_COLORS[sub.category] ?? theme.colors.primary;
              const symbol = CURRENCY_SYMBOLS[sub.currency] ?? sub.currency;
              const isLast = index === upcomingPayments.length - 1;
              return (
                <View
                  key={sub.id}
                  style={[
                    styles.upcomingRow,
                    !isLast && {
                      borderBottomWidth: 1,
                      borderBottomColor: theme.colors.border,
                    },
                  ]}
                >
                  <View
                    style={[styles.catDot, { backgroundColor: `${catColor}30` }]}
                  >
                    <View
                      style={[styles.catDotInner, { backgroundColor: catColor }]}
                    />
                  </View>
                  <View style={styles.upcomingInfo}>
                    <Text
                      style={[styles.upcomingName, { color: theme.colors.text }]}
                      numberOfLines={1}
                    >
                      {sub.name}
                    </Text>
                    <Text
                      style={[
                        styles.upcomingDays,
                        {
                          color:
                            days === 0
                              ? theme.colors.error
                              : days === 1
                              ? theme.colors.warning
                              : theme.colors.textSecondary,
                        },
                      ]}
                    >
                      {daysLabel(days)}
                    </Text>
                  </View>
                  <Text style={[styles.upcomingAmount, { color: theme.colors.primary }]}>
                    {symbol}
                    {sub.amount.toFixed(2)}
                  </Text>
                </View>
              );
            })}
          </View>
        </>
      )}

      {/* ── Category Breakdown ─────────────────────── */}
      {categoryBreakdown.length > 0 && (
        <>
          <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>
            Kategori Dağılımı
          </Text>
          <View
            style={[
              styles.card,
              { backgroundColor: theme.colors.surface, borderColor: theme.colors.border },
            ]}
          >
            {categoryBreakdown.map(({ category, amount, percent }) => {
              const catColor = CATEGORY_COLORS[category] ?? theme.colors.primary;
              return (
                <View key={category} style={styles.categoryRow}>
                  <View style={styles.categoryLabelRow}>
                    <View
                      style={[styles.categoryDot, { backgroundColor: catColor }]}
                    />
                    <Text
                      style={[styles.categoryName, { color: theme.colors.text }]}
                    >
                      {category}
                    </Text>
                    <Text
                      style={[
                        styles.categoryPercent,
                        { color: theme.colors.textSecondary },
                      ]}
                    >
                      {percent.toFixed(0)}%
                    </Text>
                    <Text
                      style={[styles.categoryAmount, { color: theme.colors.primary }]}
                    >
                      ₺{amount.toFixed(0)}
                    </Text>
                  </View>
                  <View
                    style={[
                      styles.barTrack,
                      { backgroundColor: `${catColor}20` },
                    ]}
                  >
                    <View
                      style={[
                        styles.barFill,
                        {
                          backgroundColor: catColor,
                          width: `${Math.max(percent, 2)}%`,
                        },
                      ]}
                    />
                  </View>
                </View>
              );
            })}
          </View>
        </>
      )}

      {activeSubscriptions.length === 0 && (
        <View
          style={[
            styles.card,
            styles.emptyCard,
            { backgroundColor: theme.colors.surface, borderColor: theme.colors.border },
          ]}
        >
          <Text style={[styles.emptyText, { color: theme.colors.textSecondary }]}>
            Henüz aktif abonelik yok. Abonelik ekleyerek başlayın!
          </Text>
        </View>
      )}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  content: {
    padding: SPACING.md,
    paddingBottom: SPACING.xxl,
  },
  sectionTitle: {
    fontSize: FONT_SIZES.md,
    fontWeight: '700',
    marginTop: SPACING.lg,
    marginBottom: SPACING.sm,
  },
  summaryRow: {
    flexDirection: 'row',
    marginHorizontal: -SPACING.xs,
    marginBottom: SPACING.sm,
  },
  statRow: {
    flexDirection: 'row',
    gap: SPACING.sm,
    marginBottom: SPACING.xs,
  },
  statCard: {
    flex: 1,
    borderRadius: BORDER_RADIUS.md,
    borderWidth: 1,
    padding: SPACING.md,
    alignItems: 'center',
  },
  statValue: {
    fontSize: FONT_SIZES.xl,
    fontWeight: '800',
  },
  statLabel: {
    fontSize: FONT_SIZES.xs,
    fontWeight: '500',
    marginTop: 2,
  },
  card: {
    borderRadius: BORDER_RADIUS.md,
    borderWidth: 1,
    marginBottom: SPACING.sm,
    overflow: 'hidden',
  },
  upcomingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: SPACING.md,
  },
  catDot: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SPACING.sm,
  },
  catDotInner: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  upcomingInfo: {
    flex: 1,
  },
  upcomingName: {
    fontSize: FONT_SIZES.sm,
    fontWeight: '600',
  },
  upcomingDays: {
    fontSize: FONT_SIZES.xs,
    fontWeight: '500',
    marginTop: 2,
  },
  upcomingAmount: {
    fontSize: FONT_SIZES.sm,
    fontWeight: '700',
  },
  categoryRow: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
  },
  categoryLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.xs,
  },
  categoryDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginRight: SPACING.sm,
  },
  categoryName: {
    flex: 1,
    fontSize: FONT_SIZES.sm,
    fontWeight: '600',
  },
  categoryPercent: {
    fontSize: FONT_SIZES.xs,
    fontWeight: '500',
    marginRight: SPACING.sm,
  },
  categoryAmount: {
    fontSize: FONT_SIZES.sm,
    fontWeight: '700',
  },
  barTrack: {
    height: 6,
    borderRadius: 3,
    overflow: 'hidden',
  },
  barFill: {
    height: 6,
    borderRadius: 3,
  },
  emptyCard: {
    padding: SPACING.xl,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: FONT_SIZES.sm,
    textAlign: 'center',
    lineHeight: 22,
  },
});
