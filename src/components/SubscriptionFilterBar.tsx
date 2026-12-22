import React from 'react';
import {
  View,
  Text,
  TextInput,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';
import {
  SPACING,
  FONT_SIZES,
  BORDER_RADIUS,
  CATEGORY_OPTIONS,
} from '../constants/theme';
import { SubscriptionCategory } from '../types';
import { FilterChip } from './FilterChip';

export type StatusFilter = 'Tümü' | 'Aktif' | 'Pasif';
export type SortMode = 'none' | 'price_asc' | 'price_desc' | 'date_asc';

const STATUS_FILTERS: StatusFilter[] = ['Tümü', 'Aktif', 'Pasif'];

const SORT_OPTIONS: { label: string; value: SortMode }[] = [
  { label: 'Varsayılan', value: 'none' },
  { label: 'Fiyat ↑', value: 'price_asc' },
  { label: 'Fiyat ↓', value: 'price_desc' },
  { label: 'Yakın Ödeme', value: 'date_asc' },
];

export interface SubscriptionFilterBarProps {
  searchQuery: string;
  onChangeSearch: (value: string) => void;
  statusFilter: StatusFilter;
  onChangeStatus: (value: StatusFilter) => void;
  categoryFilter: SubscriptionCategory | 'Tümü';
  onChangeCategory: (value: SubscriptionCategory | 'Tümü') => void;
  sortMode: SortMode;
  onChangeSort: (value: SortMode) => void;
  activeFilterCount: number;
  onClearAll: () => void;
}

export const SubscriptionFilterBar: React.FC<SubscriptionFilterBarProps> = ({
  searchQuery,
  onChangeSearch,
  statusFilter,
  onChangeStatus,
  categoryFilter,
  onChangeCategory,
  sortMode,
  onChangeSort,
  activeFilterCount,
  onClearAll,
}) => {
  const { theme } = useTheme();

  return (
    <View>
      <View
        style={[
          styles.searchBar,
          { backgroundColor: theme.surface, borderColor: theme.border },
        ]}
      >
        <Ionicons
          name="search-outline"
          size={18}
          color={theme.textSecondary}
          style={styles.searchIcon}
        />
        <TextInput
          style={[styles.searchInput, { color: theme.text }]}
          placeholder="Abonelik ara..."
          placeholderTextColor={theme.textSecondary}
          accessibilityLabel="Abonelik adı ile ara"
          value={searchQuery}
          onChangeText={onChangeSearch}
          autoCapitalize="none"
          autoCorrect={false}
          returnKeyType="search"
        />
        {searchQuery.length > 0 && (
          <TouchableOpacity
            onPress={() => onChangeSearch('')}
            hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
            accessibilityRole="button"
            accessibilityLabel="Arama metnini temizle"
            style={styles.clearIconBtn}
          >
            <Ionicons
              name="close-circle"
              size={18}
              color={theme.textSecondary}
            />
          </TouchableOpacity>
        )}
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        style={styles.chipsScroll}
        contentContainerStyle={styles.chipsContent}
      >
        {STATUS_FILTERS.map((sf) => (
          <FilterChip
            key={sf}
            label={sf}
            isActive={statusFilter === sf}
            onPress={() => onChangeStatus(sf)}
          />
        ))}
        <View style={[styles.chipDivider, { backgroundColor: theme.border }]} />
        <FilterChip
          key="cat-all"
          label="Tüm Kategoriler"
          isActive={categoryFilter === 'Tümü'}
          onPress={() => onChangeCategory('Tümü')}
        />
        {CATEGORY_OPTIONS.map((cat) => (
          <FilterChip
            key={cat}
            label={cat}
            isActive={categoryFilter === cat}
            onPress={() => onChangeCategory(cat as SubscriptionCategory)}
          />
        ))}
      </ScrollView>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        style={styles.sortScroll}
        contentContainerStyle={styles.chipsContent}
      >
        {SORT_OPTIONS.map((opt) => (
          <FilterChip
            key={opt.value}
            label={opt.label}
            isActive={sortMode === opt.value}
            onPress={() => onChangeSort(opt.value)}
          />
        ))}
      </ScrollView>

      {activeFilterCount > 0 && (
        <View style={styles.filterStatusBar}>
          <View style={[styles.filterCountBadge, { backgroundColor: `${theme.primary}1A` }]}>
            <Ionicons name="funnel-outline" size={13} color={theme.primary} />
            <Text style={[styles.filterCountText, { color: theme.primary }]}>
              {activeFilterCount} aktif filtre
            </Text>
          </View>
          <TouchableOpacity
            onPress={onClearAll}
            activeOpacity={0.7}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            accessibilityRole="button"
            accessibilityLabel="Aktif filtreleri temizle"
            style={[styles.clearButton, { borderColor: theme.error }]}
          >
            <Ionicons name="close-outline" size={14} color={theme.error} />
            <Text style={[styles.clearButtonText, { color: theme.error }]}>
              Filtreleri Temizle
            </Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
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
  searchIcon: { marginRight: SPACING.sm },
  searchInput: { flex: 1, fontSize: FONT_SIZES.sm, height: '100%' },
  clearIconBtn: {
    minWidth: 28,
    minHeight: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chipsScroll: { flexGrow: 0 },
  sortScroll: { flexGrow: 0, marginBottom: SPACING.xs },
  chipsContent: { paddingHorizontal: SPACING.md, paddingVertical: SPACING.xs + 2 },
  chipDivider: { width: 1, height: 20, marginRight: SPACING.sm, alignSelf: 'center' },
  filterStatusBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: SPACING.md,
    marginBottom: SPACING.sm,
  },
  filterCountBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xs,
    borderRadius: BORDER_RADIUS.full,
  },
  filterCountText: { fontSize: FONT_SIZES.xs, fontWeight: '700' },
  clearButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xs,
    borderRadius: BORDER_RADIUS.full,
    borderWidth: 1,
  },
  clearButtonText: { fontSize: FONT_SIZES.xs, fontWeight: '600' },
});
