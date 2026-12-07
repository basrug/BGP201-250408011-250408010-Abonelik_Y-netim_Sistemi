import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Currency, Subscription } from '../types';
import { useTheme } from '../context/ThemeContext';
import { SPACING, FONT_SIZES, BORDER_RADIUS } from '../constants/theme';
import { formatCurrency } from '../services/currencyService';
import {
  estimatePaidCycles,
  getAnnualEquivalent,
} from '../utils/subscriptionHelpers';

export interface DetailProjectionCardProps {
  subscription: Subscription;
  paidCount: number;
  selectedCurrency: Currency;
  convertAmount: (amount: number, from: Currency, to: Currency) => number;
}

export const DetailProjectionCard: React.FC<DetailProjectionCardProps> = ({
  subscription,
  paidCount,
  selectedCurrency,
  convertAmount,
}) => {
  const { theme } = useTheme();

  const estimatedCycles = estimatePaidCycles(subscription, paidCount);
  const totalSpentOriginal = subscription.amount * estimatedCycles;
  const totalSpentConverted = convertAmount(
    totalSpentOriginal,
    subscription.currency,
    selectedCurrency
  );

  const annualOriginal = getAnnualEquivalent(subscription);
  const annualConverted = convertAmount(
    annualOriginal,
    subscription.currency,
    selectedCurrency
  );

  const showOriginalHint = subscription.currency !== selectedCurrency;

  return (
    <View
      style={[
        styles.card,
        { backgroundColor: theme.surface, borderColor: theme.border },
      ]}
    >
      <View style={styles.headerRow}>
        <Ionicons name="stats-chart-outline" size={16} color={theme.primary} />
        <Text style={[styles.headerTitle, { color: theme.text }]}>
          Harcama Özeti ve Yıllık Projeksiyon
        </Text>
      </View>

      <View style={styles.grid}>
        <View style={[styles.box, { backgroundColor: theme.background }]}>
          <Text style={[styles.boxLabel, { color: theme.textSecondary }]}>
            Bugüne Kadar Tahmini
          </Text>
          <Text style={[styles.boxValue, { color: theme.primary }]}>
            {formatCurrency(totalSpentConverted, selectedCurrency)}
          </Text>
          <Text style={[styles.boxSub, { color: theme.textSecondary }]}>
            ~{estimatedCycles} ödeme dönemi
            {showOriginalHint
              ? ` (${formatCurrency(totalSpentOriginal, subscription.currency)})`
              : ''}
          </Text>
        </View>

        <View style={[styles.box, { backgroundColor: theme.background }]}>
          <Text style={[styles.boxLabel, { color: theme.textSecondary }]}>
            Yıllık Projeksiyon
          </Text>
          <Text style={[styles.boxValue, { color: theme.success }]}>
            {formatCurrency(annualConverted, selectedCurrency)}
          </Text>
          <Text style={[styles.boxSub, { color: theme.textSecondary }]}>
            12 aylık tahmini yük
            {showOriginalHint
              ? ` (${formatCurrency(annualOriginal, subscription.currency)})`
              : ''}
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
    marginBottom: SPACING.md,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs + 2,
    marginBottom: SPACING.sm,
  },
  headerTitle: {
    fontSize: FONT_SIZES.sm,
    fontWeight: '700',
  },
  grid: {
    flexDirection: 'row',
    gap: SPACING.sm,
  },
  box: {
    flex: 1,
    borderRadius: BORDER_RADIUS.sm,
    padding: SPACING.sm + 2,
    gap: 3,
  },
  boxLabel: {
    fontSize: FONT_SIZES.xs,
    fontWeight: '600',
  },
  boxValue: {
    fontSize: FONT_SIZES.md,
    fontWeight: '800',
  },
  boxSub: {
    fontSize: FONT_SIZES.xs,
    lineHeight: 16,
  },
});
