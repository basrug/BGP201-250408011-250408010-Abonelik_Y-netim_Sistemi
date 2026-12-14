import React, { useState, useMemo, useCallback } from 'react';
import {
  StyleSheet,
  Text,
  View,
  FlatList,
  RefreshControl,
  Keyboard,
} from 'react-native';
import { useTheme } from '../context/ThemeContext';
import { useSubscriptions } from '../context/SubscriptionContext';
import { SPACING, FONT_SIZES } from '../constants/theme';
import { MainTabScreenProps } from '../navigation/types';
import { Subscription, SubscriptionCategory } from '../types';
import { SubscriptionCard } from '../components/SubscriptionCard';
import { EmptyState } from '../components/EmptyState';
import { LoadingSkeleton } from '../components/LoadingSkeleton';
import {
  SubscriptionFilterBar,
  StatusFilter,
  SortMode,
} from '../components/SubscriptionFilterBar';
import { usePaymentSchedule, getDaysUntilDate } from '../utils/paymentDates';

export const SubscriptionsScreen: React.FC<MainTabScreenProps<'Subscriptions'>> = ({
  navigation,
}) => {
  const { theme } = useTheme();
  const {
    subscriptions,
    isLoading,
    deleteSubscription,
    selectedCurrency,
    convertAmount,
    refreshSubscriptions,
  } = useSubscriptions();
  const { getNextDate } = usePaymentSchedule();

  const [searchQuery, setSearchQuery] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('Tümü');
  const [categoryFilter, setCategoryFilter] = useState<SubscriptionCategory | 'Tümü'>('Tümü');
  const [sortMode, setSortMode] = useState<SortMode>('none');
  const [refreshing, setRefreshing] = useState<boolean>(false);

  const activeFilterCount = useMemo(() => {
    let count = 0;
    if (searchQuery.trim().length > 0) count += 1;
    if (statusFilter !== 'Tümü') count += 1;
    if (categoryFilter !== 'Tümü') count += 1;
    if (sortMode !== 'none') count += 1;
    return count;
  }, [searchQuery, statusFilter, categoryFilter, sortMode]);

  const clearAllFilters = useCallback((): void => {
    setSearchQuery('');
    setStatusFilter('Tümü');
    setCategoryFilter('Tümü');
    setSortMode('none');
  }, []);

  const handleRefresh = useCallback(async (): Promise<void> => {
    setRefreshing(true);
    try {
      await refreshSubscriptions();
    } finally {
      setRefreshing(false);
    }
  }, [refreshSubscriptions]);

  const filteredAndSorted = useMemo<Subscription[]>(() => {
    let result = subscriptions;
    const q = searchQuery.trim().toLowerCase();
    if (q) {
      result = result.filter((s) => s.name.toLowerCase().includes(q));
    }
    if (statusFilter === 'Aktif') {
      result = result.filter((s) => s.isActive);
    } else if (statusFilter === 'Pasif') {
      result = result.filter((s) => !s.isActive);
    }
    if (categoryFilter !== 'Tümü') {
      result = result.filter((s) => s.category === categoryFilter);
    }

    const sorted = [...result];
    if (sortMode === 'price_asc') {
      sorted.sort(
        (a, b) =>
          convertAmount(a.amount, a.currency, selectedCurrency) -
          convertAmount(b.amount, b.currency, selectedCurrency)
      );
    } else if (sortMode === 'price_desc') {
      sorted.sort(
        (a, b) =>
          convertAmount(b.amount, b.currency, selectedCurrency) -
          convertAmount(a.amount, a.currency, selectedCurrency)
      );
    } else if (sortMode === 'date_asc') {
      sorted.sort(
        (a, b) => getNextDate(a).getTime() - getNextDate(b).getTime()
      );
    }

    return sorted;
  }, [
    subscriptions,
    searchQuery,
    statusFilter,
    categoryFilter,
    sortMode,
    convertAmount,
    selectedCurrency,
    getNextDate,
  ]);

  const handleCardPress = useCallback(
    (sub: Subscription): void => {
      Keyboard.dismiss();
      navigation.navigate('SubscriptionDetail', { subscriptionId: sub.id });
    },
    [navigation]
  );

  const keyExtractor = useCallback((item: Subscription): string => item.id, []);

  if (isLoading && subscriptions.length === 0) {
    return (
      <LoadingSkeleton
        variant="list"
        message="Abonelik listesi yükleniyor..."
      />
    );
  }

  return (
    <View style={[styles.screen, { backgroundColor: theme.background }]}>
      <SubscriptionFilterBar
        searchQuery={searchQuery}
        onChangeSearch={setSearchQuery}
        statusFilter={statusFilter}
        onChangeStatus={setStatusFilter}
        categoryFilter={categoryFilter}
        onChangeCategory={setCategoryFilter}
        sortMode={sortMode}
        onChangeSort={setSortMode}
        activeFilterCount={activeFilterCount}
        onClearAll={clearAllFilters}
      />

      <FlatList
        data={filteredAndSorted}
        keyExtractor={keyExtractor}
        removeClippedSubviews
        keyboardShouldPersistTaps="handled"
        initialNumToRender={10}
        maxToRenderPerBatch={10}
        windowSize={5}
        renderItem={({ item }) => (
          <SubscriptionCard
            subscription={item}
            daysRemaining={getDaysUntilDate(getNextDate(item))}
            onPress={handleCardPress}
            onDelete={deleteSubscription}
          />
        )}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            tintColor={theme.primary}
            colors={[theme.primary]}
          />
        }
        contentContainerStyle={[
          styles.listContent,
          filteredAndSorted.length === 0 && styles.listEmpty,
        ]}
        ListEmptyComponent={
          <EmptyState
            title={activeFilterCount > 0 ? 'Sonuç Bulunamadı' : 'Henüz Abonelik Yok'}
            description={
              activeFilterCount > 0
                ? 'Arama veya filtre kriterlerinize uyan abonelik bulunamadı.'
                : 'İlk aboneliğinizi eklemek için + sekmesine dokunun.'
            }
            actionLabel={activeFilterCount > 0 ? 'Filtreleri Temizle' : 'Abonelik Ekle'}
            onAction={
              activeFilterCount > 0
                ? clearAllFilters
                : () => navigation.navigate('AddSubscription')
            }
          />
        }
        showsVerticalScrollIndicator={false}
      />

      {filteredAndSorted.length > 0 && (
        <View
          style={[
            styles.footer,
            { backgroundColor: theme.surface, borderTopColor: theme.border },
          ]}
        >
          <Text style={[styles.footerText, { color: theme.textSecondary }]}>
            {filteredAndSorted.length} abonelik listeleniyor ({selectedCurrency})
          </Text>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  screen: { flex: 1 },
  listContent: { paddingHorizontal: SPACING.md, paddingBottom: SPACING.md },
  listEmpty: { flexGrow: 1 },
  footer: { paddingVertical: SPACING.sm, alignItems: 'center', borderTopWidth: 1 },
  footerText: { fontSize: FONT_SIZES.xs, fontWeight: '500' },
});
