import React from 'react';
import { View, Text, Switch, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Currency, Subscription } from '../types';
import { useTheme } from '../context/ThemeContext';
import { SPACING, FONT_SIZES, BORDER_RADIUS } from '../constants/theme';
import {
  formatMoney,
  getCategoryMeta,
  getDueBadgeMeta,
  getMonthlyEquivalent,
} from '../utils/subscriptionHelpers';

export interface DetailHeroCardProps {
  subscription: Subscription;
  daysRemaining: number;
  selectedCurrency: Currency;
  convertAmount: (amount: number, from: Currency, to: Currency) => number;
  onToggleStatus: () => void;
}

export const DetailHeroCard: React.FC<DetailHeroCardProps> = ({
  subscription,
  daysRemaining,
  selectedCurrency,
  convertAmount,
  onToggleStatus,
}) => {
  const { theme } = useTheme();
  const catMeta = getCategoryMeta(subscription.category, theme);
  const dueBadge = getDueBadgeMeta(daysRemaining, theme);
  const monthlyConverted = convertAmount(
    getMonthlyEquivalent(subscription),
    subscription.currency,
    selectedCurrency
  );

  return (
    <View
      style={[
        styles.card,
        { backgroundColor: theme.surface, borderColor: theme.border },
      ]}
    >
      <View style={styles.topBadges}>
        <View style={[styles.badge, { backgroundColor: `${catMeta.color}20` }]}>
          <Ionicons name={catMeta.icon} size={13} color={catMeta.color} />
          <Text style={[styles.badgeText, { color: catMeta.color }]}>
            {subscription.category}
          </Text>
        </View>
        {subscription.isActive && (
          <View style={[styles.badge, { backgroundColor: `${dueBadge.color}20` }]}>
            <Ionicons name="time-outline" size={13} color={dueBadge.color} />
            <Text style={[styles.badgeText, { color: dueBadge.color }]}>
              {dueBadge.label}
            </Text>
          </View>
        )}
      </View>

      <Text
        style={[styles.name, { color: theme.text }]}
        numberOfLines={1}
        ellipsizeMode="tail"
      >
        {subscription.name}
      </Text>

      <Text style={[styles.amount, { color: catMeta.color }]}>
        {formatMoney(subscription.amount, subscription.currency)}
        <Text style={[styles.cycle, { color: theme.textSecondary }]}>
          {' '}
          / {subscription.billingCycle === 'monthly' ? 'ay' : 'yıl'}
        </Text>
      </Text>

      <Text style={[styles.monthlyHint, { color: theme.textSecondary }]}>
        Aylık karşılık: {formatMoney(monthlyConverted, selectedCurrency)}
      </Text>

      <View style={[styles.statusRow, { borderTopColor: theme.border }]}>
        <View>
          <Text style={[styles.statusLabel, { color: theme.text }]}>
            Abonelik Durumu
          </Text>
          <Text
            style={[
              styles.statusSub,
              {
                color: subscription.isActive
                  ? theme.success
                  : theme.textSecondary,
              },
            ]}
          >
            {subscription.isActive ? 'Aktif' : 'Pasif (duraklatıldı)'}
          </Text>
        </View>
        <Switch
          value={subscription.isActive}
          onValueChange={onToggleStatus}
          accessibilityRole="switch"
          accessibilityLabel={`${subscription.name} abonelik durumu`}
          trackColor={{ false: theme.border, true: `${theme.success}80` }}
          thumbColor={
            subscription.isActive ? theme.success : theme.textSecondary
          }
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    borderRadius: BORDER_RADIUS.lg,
    borderWidth: 1,
    padding: SPACING.lg,
    marginBottom: SPACING.md,
  },
  topBadges: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.xs,
    marginBottom: SPACING.sm,
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: SPACING.sm,
    paddingVertical: 4,
    borderRadius: BORDER_RADIUS.full,
  },
  badgeText: { fontSize: FONT_SIZES.xs, fontWeight: '700' },
  name: { fontSize: FONT_SIZES.xxl, fontWeight: '800', marginBottom: SPACING.xs },
  amount: { fontSize: FONT_SIZES.xl, fontWeight: '800' },
  cycle: { fontSize: FONT_SIZES.md, fontWeight: '500' },
  monthlyHint: { fontSize: FONT_SIZES.xs, marginTop: SPACING.xs },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: SPACING.md,
    paddingTop: SPACING.md,
    borderTopWidth: 1,
  },
  statusLabel: { fontSize: FONT_SIZES.sm, fontWeight: '600' },
  statusSub: { fontSize: FONT_SIZES.xs, fontWeight: '500', marginTop: 2 },
});
