import React, { useState, useMemo } from 'react';
import {
  StyleSheet,
  Text,
  View,
  FlatList,
  TextInput,
  ScrollView,
} from 'react-native';
import { useTheme } from '../context/ThemeContext';
import { useSubscriptions } from '../context/SubscriptionContext';
import { SPACING, FONT_SIZES, BORDER_RADIUS, CATEGORY_OPTIONS } from '../constants/theme';
import { MainTabScreenProps } from '../navigation/types';
import { Subscription, SubscriptionCategory } from '../types';
import { SubscriptionCard } from '../components/SubscriptionCard';
import { FilterChip } from '../components/FilterChip';
import { EmptyState } from '../components/EmptyState';
import { Ionicons } from '@expo/vector-icons';

type StatusFilter = 'Tümü' | 'Aktif' | 'Pasif';
type SortMode = 'none' | 'price_asc' | 'price_desc' | 'date_asc';

const STATUS_FILTERS: StatusFilter[] = ['Tümü', 'Aktif', 'Pasif'];

const SORT_OPTIONS: { label: string; value: SortMode }[] = [
  { label: 'Varsayılan', value: 'none' },
  { label: 'Fiyat ↑', value: 'price_asc' },
  { label: 'Fiyat ↓', value: 'price_desc' },
  { label: 'Yakın Ödeme', value: 'date_asc' },
];

function getNextPaymentDay(paymentDay: number): number {
  const today = new Date();
  const thisMonth = new Date(today.getFullYear(), today.getMonth(), paymentDay);
  if (thisMonth <= today) {
    return new Date(today.getFullYear(), today.getMonth() + 1, paymentDay).getTime();
  }
  return thisMonth.getTime();
}

export const SubscriptionsScreen: React.FC<MainTabScreenProps<'Subscriptions'>> = ({
  navigation,
}) => {
  const { theme } = useTheme();
  const { subscriptions, deleteSubscription } = useSubscriptions();

  const [searchQuery, setSearchQuery] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('Tümü');
  const [categoryFilter, setCategoryFilter] = useState<SubscriptionCategory | 'Tümü'>('Tümü');
  const [sortMode, setSortMode] = useState<SortMode>('none');

  const filteredAndSorted = useMemo<Subscription[]>(() => {
    let result = subscriptions;

    // Search filter
    const q = searchQuery.trim().toLowerCase();
    if (q) {
      result = result.filter((s) => s.name.toLowerCase().includes(q));
    }

    // Status filter
    if (statusFilter === 'Aktif') {
      result = result.filter((s) => s.isActive);
    } else if (statusFilter === 'Pasif') {
      result = result.filter((s) => !s.isActive);
    }

    // Category filter
    if (categoryFilter !== 'Tümü') {
      result = result.filter((s) => s.category === categoryFilter);
    }

    // Sorting
    const sorted = [...result];
    if (sortMode === 'price_asc') {
      sorted.sort((a, b) => a.amount - b.amount);
    } else if (sortMode === 'price_desc') {
      sorted.sort((a, b) => b.amount - a.amount);
    } else if (sortMode === 'date_asc') {
      sorted.sort((a, b) => getNextPaymentDay(a.paymentDay) - getNextPaymentDay(b.paymentDay));
    }

    return sorted;
  }, [subscriptions, searchQuery, statusFilter, categoryFilter, sortMode]);

  const handleCardPress = (sub: Subscription): void => {
    navigation.navigate('SubscriptionDetail', { subscriptionId: sub.id });
  };

  const handleDelete = (id: string): void => {
    deleteSubscription(id);
  };

  const isFiltered =
    searchQuery.trim().length > 0 ||
    statusFilter !== 'Tümü' ||
    categoryFilter !== 'Tümü';

  return (
    <View style={[styles.screen, { backgroundColor: theme.colors.background }]}>
      {/* ── Search Bar ───────────────────────── */}
      <View
        style={[
          styles.searchBar,
          {
            backgroundColor: theme.colors.surface,
            borderColor: theme.colors.border,
          },
        ]}
      >
        <Ionicons
          name="search-outline"
          size={18}
          color={theme.colors.textSecondary}
          style={styles.searchIcon}
        />
        <TextInput
          style={[styles.searchInput, { color: theme.colors.text }]}
          placeholder="Abonelik ara..."
          placeholderTextColor={theme.colors.textSecondary}
          value={searchQuery}
          onChangeText={setSearchQuery}
          autoCapitalize="none"
          autoCorrect={false}
          returnKeyType="search"
        />
        {searchQuery.length > 0 && (
          <Ionicons
            name="close-circle"
            size={18}
            color={theme.colors.textSecondary}
            onPress={() => setSearchQuery('')}
          />
        )}
      </View>

      {/* ── Filter Chips ─────────────────────── */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.chipsScroll}
        contentContainerStyle={styles.chipsContent}
      >
        {STATUS_FILTERS.map((sf) => (
          <FilterChip
            key={sf}
            label={sf}
            isActive={statusFilter === sf}
            onPress={() => setStatusFilter(sf)}
          />
        ))}
        <View style={styles.chipDivider} />
        <FilterChip
          key="cat-all"
          label="Tüm Kategoriler"
          isActive={categoryFilter === 'Tümü'}
          onPress={() => setCategoryFilter('Tümü')}
        />
        {CATEGORY_OPTIONS.map((cat) => (
          <FilterChip
            key={cat}
            label={cat}
            isActive={categoryFilter === cat}
            onPress={() =>
              setCategoryFilter(cat as SubscriptionCategory)
            }
          />
        ))}
      </ScrollView>

      {/* ── Sort Chips ───────────────────────── */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.sortScroll}
        contentContainerStyle={styles.chipsContent}
      >
        {SORT_OPTIONS.map((opt) => (
          <FilterChip
            key={opt.value}
            label={opt.label}
            isActive={sortMode === opt.value}
            onPress={() => setSortMode(opt.value)}
          />
        ))}
      </ScrollView>

      {/* ── List ─────────────────────────────── */}
      <FlatList
        data={filteredAndSorted}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <SubscriptionCard
            subscription={item}
            onPress={handleCardPress}
            onDelete={handleDelete}
          />
        )}
        contentContainerStyle={[
          styles.listContent,
          filteredAndSorted.length === 0 && styles.listEmpty,
        ]}
        ListEmptyComponent={
          <EmptyState
            title={isFiltered ? 'Sonuç Bulunamadı' : 'Henüz Abonelik Yok'}
            description={
              isFiltered
                ? 'Arama veya filtre kriterlerinize uyan abonelik bulunamadı.'
                : 'İlk aboneliğinizi eklemek için + sekmesine dokunun.'
            }
            actionLabel={isFiltered ? 'Filtreleri Temizle' : 'Abonelik Ekle'}
            onAction={
              isFiltered
                ? () => {
                    setSearchQuery('');
                    setStatusFilter('Tümü');
                    setCategoryFilter('Tümü');
                    setSortMode('none');
                  }
                : () => navigation.navigate('AddSubscription')
            }
          />
        }
        showsVerticalScrollIndicator={false}
      />

      {/* ── Bottom count ─────────────────────── */}
      {filteredAndSorted.length > 0 && (
        <View
          style={[
            styles.footer,
            {
              backgroundColor: theme.colors.surface,
              borderTopColor: theme.colors.border,
            },
          ]}
        >
          <Text style={[styles.footerText, { color: theme.colors.textSecondary }]}>
            {filteredAndSorted.length} abonelik listeleniyor
          </Text>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: SPACING.md,
    marginTop: SPACING.md,
    marginBottom: SPACING.xs,
    borderRadius: BORDER_RADIUS.md,
    borderWidth: 1,
    paddingHorizontal: SPACING.md,
    height: 44,
  },
  searchIcon: {
    marginRight: SPACING.sm,
  },
  searchInput: {
    flex: 1,
    fontSize: FONT_SIZES.sm,
    height: '100%',
  },
  chipsScroll: {
    flexGrow: 0,
  },
  sortScroll: {
    flexGrow: 0,
    marginBottom: SPACING.xs,
  },
  chipsContent: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
  },
  chipDivider: {
    width: 1,
    height: 20,
    marginRight: SPACING.sm,
    opacity: 0.3,
    backgroundColor: '#888',
    alignSelf: 'center',
  },
  listContent: {
    paddingHorizontal: SPACING.md,
    paddingBottom: SPACING.md,
  },
  listEmpty: {
    flexGrow: 1,
  },
  footer: {
    paddingVertical: SPACING.sm,
    alignItems: 'center',
    borderTopWidth: 1,
  },
  footerText: {
    fontSize: FONT_SIZES.xs,
    fontWeight: '500',
  },
});
