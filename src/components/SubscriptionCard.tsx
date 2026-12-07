import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  StyleProp,
  ViewStyle,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Subscription } from '../types';
import { useTheme } from '../context/ThemeContext';
import { useSubscriptions } from '../context/SubscriptionContext';
import { SPACING, FONT_SIZES, BORDER_RADIUS } from '../constants/theme';
import { formatCurrency } from '../services/currencyService';
import { getCategoryMeta, getDueBadgeMeta } from '../utils/subscriptionHelpers';
import { getDaysUntilDate, usePaymentSchedule } from '../utils/paymentDates';

export interface SubscriptionCardProps {
  subscription: Subscription;
  onPress?: (subscription: Subscription) => void;
  onDelete?: (id: string) => void;
  daysRemaining?: number;
  style?: StyleProp<ViewStyle>;
}

export const SubscriptionCard: React.FC<SubscriptionCardProps> = ({
  subscription,
  onPress,
  onDelete,
  daysRemaining: propDaysRemaining,
  style,
}) => {
  const { theme } = useTheme();
  const { selectedCurrency, convertAmount } = useSubscriptions();
  const { getNextDate } = usePaymentSchedule();

  const categoryMeta = getCategoryMeta(subscription.category, theme);
  const convertedAmount = convertAmount(
    subscription.amount,
    subscription.currency,
    selectedCurrency
  );

  const computedDays =
    propDaysRemaining !== undefined
      ? propDaysRemaining
      : getDaysUntilDate(getNextDate(subscription));
  const dueBadge = getDueBadgeMeta(computedDays, theme);
  const cycleText = subscription.billingCycle === 'monthly' ? 'Aylık' : 'Yıllık';

  return (
    <TouchableOpacity
      activeOpacity={0.7}
      onPress={() => onPress?.(subscription)}
      style={[
        styles.card,
        {
          backgroundColor: theme.surface,
          borderColor: theme.border,
          opacity: subscription.isActive ? 1 : 0.65,
        },
        style,
      ]}
    >
      <View style={styles.cardHeader}>
        <View style={styles.titleContainer}>
          <View style={styles.nameRow}>
            <View
              style={[
                styles.iconCircle,
                { backgroundColor: `${categoryMeta.color}18` },
              ]}
            >
              <Ionicons
                name={categoryMeta.icon}
                size={16}
                color={categoryMeta.color}
              />
            </View>
            <Text style={[styles.name, { color: theme.text }]} numberOfLines={1}>
              {subscription.name}
            </Text>
          </View>

          <View style={styles.badgeRow}>
            <View
              style={[
                styles.categoryBadge,
                { backgroundColor: `${categoryMeta.color}1A` },
              ]}
            >
              <Text style={[styles.categoryText, { color: categoryMeta.color }]}>
                {subscription.category}
              </Text>
            </View>

            {subscription.isActive && (
              <View
                style={[
                  styles.dueBadge,
                  { backgroundColor: `${dueBadge.color}1A` },
                ]}
              >
                <Ionicons
                  name={dueBadge.isOverdue ? 'alert-circle-outline' : 'time-outline'}
                  size={12}
                  color={dueBadge.color}
                />
                <Text style={[styles.dueBadgeText, { color: dueBadge.color }]}>
                  {dueBadge.label}
                </Text>
              </View>
            )}
          </View>
        </View>

        <View style={styles.priceContainer}>
          <Text style={[styles.amount, { color: theme.primary }]}>
            {formatCurrency(convertedAmount, selectedCurrency)}
          </Text>
          <Text style={[styles.cycleText, { color: theme.textSecondary }]}>
            /{cycleText}
          </Text>
          {subscription.currency !== selectedCurrency && (
            <Text style={[styles.originalAmount, { color: theme.textSecondary }]}>
              ({formatCurrency(subscription.amount, subscription.currency)})
            </Text>
          )}
        </View>
      </View>

      <View style={[styles.cardFooter, { borderTopColor: theme.border }]}>
        <Text style={[styles.paymentDayText, { color: theme.textSecondary }]}>
          Ödeme: Her ayın {subscription.paymentDay}. günü
        </Text>

        <View style={styles.footerRight}>
          <View
            style={[
              styles.statusBadge,
              {
                backgroundColor: subscription.isActive
                  ? `${theme.success}20`
                  : `${theme.textSecondary}20`,
              },
            ]}
          >
            <Text
              style={[
                styles.statusBadgeText,
                {
                  color: subscription.isActive
                    ? theme.success
                    : theme.textSecondary,
                },
              ]}
            >
              {subscription.isActive ? 'Aktif' : 'Pasif'}
            </Text>
          </View>
          {onDelete && (
            <TouchableOpacity
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              onPress={() => onDelete(subscription.id)}
              style={styles.deleteButton}
            >
              <Text style={[styles.deleteButtonText, { color: theme.error }]}>
                Sil
              </Text>
            </TouchableOpacity>
          )}
        </View>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    borderRadius: BORDER_RADIUS.md,
    borderWidth: 1,
    padding: SPACING.md,
    marginBottom: SPACING.md,
    elevation: 2,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: SPACING.sm,
  },
  titleContainer: {
    flex: 1,
    marginRight: SPACING.sm,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs + 2,
    marginBottom: SPACING.xs,
  },
  iconCircle: {
    width: 28,
    height: 28,
    borderRadius: BORDER_RADIUS.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  name: {
    fontSize: FONT_SIZES.md,
    fontWeight: '700',
    flex: 1,
  },
  badgeRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.xs,
  },
  categoryBadge: {
    paddingHorizontal: SPACING.sm,
    paddingVertical: 2,
    borderRadius: BORDER_RADIUS.xs + 2,
  },
  categoryText: {
    fontSize: FONT_SIZES.xs,
    fontWeight: '600',
  },
  dueBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    paddingHorizontal: SPACING.sm,
    paddingVertical: 2,
    borderRadius: BORDER_RADIUS.xs + 2,
  },
  dueBadgeText: {
    fontSize: FONT_SIZES.xs,
    fontWeight: '700',
  },
  priceContainer: {
    alignItems: 'flex-end',
  },
  amount: {
    fontSize: FONT_SIZES.md,
    fontWeight: '800',
  },
  cycleText: {
    fontSize: FONT_SIZES.xs,
    fontWeight: '500',
  },
  originalAmount: {
    fontSize: FONT_SIZES.xs,
    marginTop: 2,
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: SPACING.sm,
    borderTopWidth: 1,
  },
  paymentDayText: {
    fontSize: FONT_SIZES.xs,
    fontWeight: '500',
    flex: 1,
  },
  footerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  statusBadge: {
    paddingHorizontal: SPACING.sm,
    paddingVertical: 2,
    borderRadius: BORDER_RADIUS.xs + 2,
  },
  statusBadgeText: {
    fontSize: FONT_SIZES.xs,
    fontWeight: '700',
  },
  deleteButton: {
    paddingHorizontal: SPACING.xs,
  },
  deleteButtonText: {
    fontSize: FONT_SIZES.xs,
    fontWeight: '600',
  },
});
