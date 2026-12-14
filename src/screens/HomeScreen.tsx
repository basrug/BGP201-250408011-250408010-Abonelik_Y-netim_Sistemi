import React, { useMemo, useState, useCallback } from 'react';
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  RefreshControl,
  Alert,
} from 'react-native';
import { useTheme } from '../context/ThemeContext';
import { useSubscriptions } from '../context/SubscriptionContext';
import { SPACING, FONT_SIZES, BORDER_RADIUS } from '../constants/theme';
import { MainTabScreenProps } from '../navigation/types';
import { Subscription, SubscriptionCategory } from '../types';
import { HomeSummaryHeader } from '../components/HomeSummaryHeader';
import { AnalyticsCard } from '../components/AnalyticsCard';
import { UpcomingPaymentRow } from '../components/UpcomingPaymentRow';
import { LoadingSkeleton } from '../components/LoadingSkeleton';
import {
  CategoryBreakdownCard,
  CategoryBreakdownItem,
} from '../components/CategoryBreakdownCard';
import { usePaymentSchedule, getDaysUntilDate } from '../utils/paymentDates';
import {
  formatShortDate,
  getMonthlyEquivalent,
} from '../utils/subscriptionHelpers';

export const HomeScreen: React.FC<MainTabScreenProps<'Home'>> = ({
  navigation,
}) => {
  const { theme } = useTheme();
  const {
    subscriptions,
    isLoading,
    selectedCurrency,
    setSelectedCurrency,
    exchangeRates,
    convertAmount,
    totalMonthlyExpense,
    refreshSubscriptions,
  } = useSubscriptions();
  const { getNextDate, markAsPaid } = usePaymentSchedule();
  const [refreshing, setRefreshing] = useState<boolean>(false);

  const activeSubscriptions = useMemo(
    () => subscriptions.filter((s) => s.isActive),
    [subscriptions]
  );

  const yearlyEstimate = totalMonthlyExpense * 12;

  const calendarPayments = useMemo(() => {
    return activeSubscriptions
      .map((sub) => {
        const nextDate = getNextDate(sub);
        const days = getDaysUntilDate(nextDate);
        const converted = convertAmount(sub.amount, sub.currency, selectedCurrency);
        return { sub, nextDate, days, converted };
      })
      .sort((a, b) => a.nextDate.getTime() - b.nextDate.getTime());
  }, [activeSubscriptions, getNextDate, convertAmount, selectedCurrency]);

  const urgentCount = useMemo(
    () => calendarPayments.filter((item) => item.days <= 7).length,
    [calendarPayments]
  );

  const topSubscriptionStats = useMemo(() => {
    let topSub: Subscription | null = null;
    let topConverted = 0;

    activeSubscriptions.forEach((sub) => {
      const monthly = getMonthlyEquivalent(sub);
      const converted = convertAmount(monthly, sub.currency, selectedCurrency);
      if (!topSub || converted > topConverted) {
        topSub = sub;
        topConverted = converted;
      }
    });

    return { topSub, topConverted };
  }, [activeSubscriptions, convertAmount, selectedCurrency]);

  const categoryBreakdown = useMemo<CategoryBreakdownItem[]>(() => {
    const totals: Partial<Record<SubscriptionCategory, number>> = {};
    activeSubscriptions.forEach((sub) => {
      const monthly = getMonthlyEquivalent(sub);
      const converted = convertAmount(monthly, sub.currency, selectedCurrency);
      totals[sub.category] = (totals[sub.category] ?? 0) + converted;
    });

    return Object.entries(totals)
      .map(([cat, amount]) => ({
        category: cat as SubscriptionCategory,
        amount: amount ?? 0,
        percent:
          totalMonthlyExpense > 0
            ? ((amount ?? 0) / totalMonthlyExpense) * 100
            : 0,
      }))
      .sort((a, b) => b.amount - a.amount);
  }, [activeSubscriptions, convertAmount, selectedCurrency, totalMonthlyExpense]);

  const handleRefresh = useCallback(async (): Promise<void> => {
    setRefreshing(true);
    try {
      await refreshSubscriptions();
    } finally {
      setRefreshing(false);
    }
  }, [refreshSubscriptions]);

  const handleMarkPaid = useCallback(
    async (sub: Subscription): Promise<void> => {
      const nextDate = await markAsPaid(sub);
      const cycleText = sub.billingCycle === 'yearly' ? '1 yıl' : '1 ay';
      Alert.alert(
        'Ödeme İşaretlendi',
        `${sub.name} ödendi olarak işaretlendi. Sonraki ödeme ${cycleText} ileri (${formatShortDate(nextDate)}) taşındı.`
      );
    },
    [markAsPaid]
  );

  if (isLoading && subscriptions.length === 0) {
    return (
      <LoadingSkeleton
        variant="home"
        message="Özet ve analizler yükleniyor..."
      />
    );
  }

  return (
    <ScrollView
      style={[styles.screen, { backgroundColor: theme.background }]}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={handleRefresh}
          tintColor={theme.primary}
          colors={[theme.primary]}
        />
      }
    >
      <HomeSummaryHeader
        selectedCurrency={selectedCurrency}
        onSelectCurrency={setSelectedCurrency}
        monthlyTotal={totalMonthlyExpense}
        yearlyEstimate={yearlyEstimate}
        activeCount={activeSubscriptions.length}
        passiveCount={subscriptions.length - activeSubscriptions.length}
        urgentCount={urgentCount}
      />

      <Text style={[styles.sectionTitle, { color: theme.text }]}>
        Analiz ve Bütçe Trendi
      </Text>
      <AnalyticsCard
        topSubscription={topSubscriptionStats.topSub}
        topMonthlyConverted={topSubscriptionStats.topConverted}
        monthlyTotal={totalMonthlyExpense}
        yearlyEstimate={yearlyEstimate}
        selectedCurrency={selectedCurrency}
        exchangeRates={exchangeRates}
        convertAmount={convertAmount}
        activeCount={activeSubscriptions.length}
      />

      <Text style={[styles.sectionTitle, { color: theme.text }]}>
        Aylık Ödeme Takvimi
      </Text>
      {calendarPayments.length > 0 ? (
        <View
          style={[
            styles.card,
            { backgroundColor: theme.surface, borderColor: theme.border },
          ]}
        >
          {calendarPayments.map(({ sub, nextDate, days, converted }, index) => (
            <UpcomingPaymentRow
              key={sub.id}
              subscription={sub}
              nextDate={nextDate}
              daysRemaining={days}
              selectedCurrency={selectedCurrency}
              convertedAmount={converted}
              isLast={index === calendarPayments.length - 1}
              onMarkPaid={handleMarkPaid}
              onPress={(item) =>
                navigation.navigate('SubscriptionDetail', { subscriptionId: item.id })
              }
            />
          ))}
        </View>
      ) : (
        <View
          style={[
            styles.card,
            styles.emptyCard,
            { backgroundColor: theme.surface, borderColor: theme.border },
          ]}
        >
          <Text style={[styles.emptyText, { color: theme.textSecondary }]}>
            Henüz aktif abonelik yok. Abonelik ekleyerek ödeme takvimini başlatın!
          </Text>
        </View>
      )}

      {categoryBreakdown.length > 0 && (
        <>
          <Text style={[styles.sectionTitle, { color: theme.text }]}>
            Kategori Dağılımı ({selectedCurrency})
          </Text>
          <CategoryBreakdownCard
            items={categoryBreakdown}
            selectedCurrency={selectedCurrency}
          />
        </>
      )}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { padding: SPACING.md, paddingBottom: SPACING.xxl },
  sectionTitle: {
    fontSize: FONT_SIZES.md,
    fontWeight: '700',
    marginTop: SPACING.md,
    marginBottom: SPACING.sm,
  },
  card: {
    borderRadius: BORDER_RADIUS.md,
    borderWidth: 1,
    marginBottom: SPACING.sm,
    overflow: 'hidden',
  },
  emptyCard: { padding: SPACING.xl, alignItems: 'center' },
  emptyText: { fontSize: FONT_SIZES.sm, textAlign: 'center', lineHeight: 22 },
});
