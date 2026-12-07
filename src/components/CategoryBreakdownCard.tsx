import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Currency, SubscriptionCategory } from '../types';
import { useTheme } from '../context/ThemeContext';
import { SPACING, FONT_SIZES, BORDER_RADIUS } from '../constants/theme';
import { formatCurrency } from '../services/currencyService';
import { getCategoryMeta } from '../utils/subscriptionHelpers';

export interface CategoryBreakdownItem {
  category: SubscriptionCategory;
  amount: number;
  percent: number;
}

export interface CategoryBreakdownCardProps {
  items: CategoryBreakdownItem[];
  selectedCurrency: Currency;
}

export const CategoryBreakdownCard: React.FC<CategoryBreakdownCardProps> = ({
  items,
  selectedCurrency,
}) => {
  const { theme } = useTheme();

  if (items.length === 0) {
    return null;
  }

  return (
    <View
      style={[
        styles.card,
        { backgroundColor: theme.surface, borderColor: theme.border },
      ]}
    >
      {items.map(({ category, amount, percent }) => {
        const catMeta = getCategoryMeta(category, theme);
        return (
          <View key={category} style={styles.row}>
            <View style={styles.labelRow}>
              <View style={[styles.dot, { backgroundColor: catMeta.color }]} />
              <Text style={[styles.name, { color: theme.text }]}>{category}</Text>
              <Text style={[styles.percent, { color: theme.textSecondary }]}>
                %{percent.toFixed(0)}
              </Text>
              <Text style={[styles.amount, { color: theme.primary }]}>
                {formatCurrency(amount, selectedCurrency)}
              </Text>
            </View>
            <View style={[styles.barTrack, { backgroundColor: `${catMeta.color}20` }]}>
              <View
                style={[
                  styles.barFill,
                  {
                    backgroundColor: catMeta.color,
                    width: `${Math.max(percent, 2)}%`,
                  },
                ]}
              />
            </View>
          </View>
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    borderRadius: BORDER_RADIUS.md,
    borderWidth: 1,
    marginBottom: SPACING.sm,
    overflow: 'hidden',
  },
  row: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
  },
  labelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.xs,
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginRight: SPACING.sm,
  },
  name: {
    flex: 1,
    fontSize: FONT_SIZES.sm,
    fontWeight: '600',
  },
  percent: {
    fontSize: FONT_SIZES.xs,
    fontWeight: '500',
    marginRight: SPACING.sm,
  },
  amount: {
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
});
