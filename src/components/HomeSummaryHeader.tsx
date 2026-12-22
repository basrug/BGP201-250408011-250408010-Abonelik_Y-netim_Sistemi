import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Currency } from '../types';
import { useTheme } from '../context/ThemeContext';
import {
  SPACING,
  FONT_SIZES,
  BORDER_RADIUS,
  CURRENCY_OPTIONS,
} from '../constants/theme';
import { formatMoney } from '../utils/subscriptionHelpers';

export interface HomeSummaryHeaderProps {
  selectedCurrency: Currency;
  onSelectCurrency: (currency: Currency) => void;
  monthlyTotal: number;
  yearlyEstimate: number;
  activeCount: number;
  passiveCount: number;
  urgentCount: number;
}

export const HomeSummaryHeader: React.FC<HomeSummaryHeaderProps> = ({
  selectedCurrency,
  onSelectCurrency,
  monthlyTotal,
  yearlyEstimate,
  activeCount,
  passiveCount,
  urgentCount,
}) => {
  const { theme } = useTheme();

  const stats = [
    { label: 'Aktif', count: activeCount, color: theme.primary },
    { label: 'Pasif', count: passiveCount, color: theme.warning },
    { label: 'Yakın/Geciken', count: urgentCount, color: theme.error },
  ];

  return (
    <View>
      <View style={styles.topHeaderRow}>
        <Text style={[styles.sectionTitle, { color: theme.text }]}>Özet</Text>
        <View style={styles.currencyGroup}>
          {CURRENCY_OPTIONS.map((curr: Currency) => {
            const active = selectedCurrency === curr;
            return (
              <TouchableOpacity
                key={curr}
                onPress={() => onSelectCurrency(curr)}
                activeOpacity={0.75}
                hitSlop={{ top: 8, bottom: 8, left: 4, right: 4 }}
                accessibilityRole="button"
                accessibilityLabel={`${curr} para birimini seç`}
                accessibilityState={{ selected: active }}
                style={[
                  styles.currencyPill,
                  {
                    backgroundColor: active ? theme.primary : theme.surface,
                    borderColor: active ? theme.primary : theme.border,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.currencyPillText,
                    { color: active ? theme.buttonText : theme.textSecondary },
                  ]}
                >
                  {curr}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>

      <View style={styles.summaryRow}>
        <View
          style={[
            styles.summaryCard,
            { backgroundColor: theme.surface, borderColor: theme.border },
          ]}
        >
          <Text style={[styles.summaryLabel, { color: theme.textSecondary }]}>
            Aylık Toplam
          </Text>
          <Text
            style={[styles.summaryValue, { color: theme.primary }]}
            numberOfLines={1}
            adjustsFontSizeToFit
          >
            {formatMoney(monthlyTotal, selectedCurrency)}
          </Text>
        </View>
        <View
          style={[
            styles.summaryCard,
            { backgroundColor: theme.surface, borderColor: theme.border },
          ]}
        >
          <Text style={[styles.summaryLabel, { color: theme.textSecondary }]}>
            Yıllık Tahmin
          </Text>
          <Text
            style={[styles.summaryValue, { color: theme.success }]}
            numberOfLines={1}
            adjustsFontSizeToFit
          >
            {formatMoney(yearlyEstimate, selectedCurrency)}
          </Text>
        </View>
      </View>

      <View style={styles.statRow}>
        {stats.map((stat) => (
          <View
            key={stat.label}
            style={[
              styles.statCard,
              { backgroundColor: theme.surface, borderColor: theme.border },
            ]}
          >
            <Text style={[styles.statValue, { color: stat.color }]}>
              {stat.count}
            </Text>
            <Text style={[styles.statLabel, { color: theme.textSecondary }]}>
              {stat.label}
            </Text>
          </View>
        ))}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  topHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  sectionTitle: { fontSize: FONT_SIZES.md, fontWeight: '700' },
  currencyGroup: { flexDirection: 'row', gap: SPACING.xs },
  currencyPill: {
    minWidth: 44,
    minHeight: 32,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: SPACING.sm + 2,
    paddingVertical: SPACING.xs,
    borderRadius: BORDER_RADIUS.full,
    borderWidth: 1,
  },
  currencyPillText: { fontSize: FONT_SIZES.xs, fontWeight: '700' },
  summaryRow: { flexDirection: 'row', gap: SPACING.sm, marginBottom: SPACING.sm },
  summaryCard: {
    flex: 1,
    borderRadius: BORDER_RADIUS.md,
    borderWidth: 1,
    padding: SPACING.md,
  },
  summaryLabel: {
    fontSize: FONT_SIZES.xs,
    fontWeight: '600',
    marginBottom: SPACING.xs,
  },
  summaryValue: { fontSize: FONT_SIZES.lg, fontWeight: '800' },
  statRow: { flexDirection: 'row', gap: SPACING.sm, marginBottom: SPACING.xs },
  statCard: {
    flex: 1,
    borderRadius: BORDER_RADIUS.md,
    borderWidth: 1,
    padding: SPACING.sm + 2,
    alignItems: 'center',
  },
  statValue: { fontSize: FONT_SIZES.xl, fontWeight: '800' },
  statLabel: { fontSize: FONT_SIZES.xs, fontWeight: '500', marginTop: 2 },
});
