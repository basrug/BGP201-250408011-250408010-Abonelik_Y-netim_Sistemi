import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Currency, Subscription } from '../types';
import { useTheme } from '../context/ThemeContext';
import { SPACING, FONT_SIZES, BORDER_RADIUS } from '../constants/theme';
import {
  formatMoney,
  formatShortDate,
  getCategoryMeta,
  getDueBadgeMeta,
} from '../utils/subscriptionHelpers';

export interface UpcomingPaymentRowProps {
  subscription: Subscription;
  nextDate: Date;
  daysRemaining: number;
  selectedCurrency: Currency;
  convertedAmount: number;
  isLast: boolean;
  onMarkPaid: (sub: Subscription) => void;
  onPress?: (sub: Subscription) => void;
}

export const UpcomingPaymentRow: React.FC<UpcomingPaymentRowProps> = ({
  subscription,
  nextDate,
  daysRemaining,
  selectedCurrency,
  convertedAmount,
  isLast,
  onMarkPaid,
  onPress,
}) => {
  const { theme } = useTheme();
  const catMeta = getCategoryMeta(subscription.category, theme);
  const dueMeta = getDueBadgeMeta(daysRemaining, theme);

  return (
    <View
      style={[
        styles.row,
        !isLast && { borderBottomWidth: 1, borderBottomColor: theme.border },
      ]}
    >
      <TouchableOpacity
        style={styles.infoTouchable}
        activeOpacity={0.7}
        accessibilityRole="button"
        accessibilityLabel={`${subscription.name} abonelik detayını aç`}
        onPress={() => onPress?.(subscription)}
      >
        <View style={[styles.iconBadge, { backgroundColor: `${catMeta.color}1C` }]}>
          <Ionicons name={catMeta.icon} size={16} color={catMeta.color} />
        </View>
        <View style={styles.textCol}>
          <Text
            style={[styles.name, { color: theme.text }]}
            numberOfLines={1}
            ellipsizeMode="tail"
          >
            {subscription.name}
          </Text>
          <View style={styles.metaRow}>
            <Text style={[styles.dueLabel, { color: dueMeta.color }]}>
              {dueMeta.label}
            </Text>
            <Text style={[styles.dateText, { color: theme.textSecondary }]}>
              • {formatShortDate(nextDate)}
            </Text>
          </View>
        </View>
      </TouchableOpacity>

      <View style={styles.rightCol}>
        <Text style={[styles.amount, { color: theme.primary }]}>
          {formatMoney(convertedAmount, selectedCurrency)}
        </Text>
        <TouchableOpacity
          activeOpacity={0.75}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          accessibilityRole="button"
          accessibilityLabel={`${subscription.name} aboneliğini ödendi olarak işaretle`}
          onPress={() => onMarkPaid(subscription)}
          style={[
            styles.payButton,
            {
              backgroundColor: `${theme.success}1A`,
              borderColor: theme.success,
            },
          ]}
        >
          <Ionicons name="checkmark-done-outline" size={13} color={theme.success} />
          <Text style={[styles.payButtonText, { color: theme.success }]}>
            Ödendi
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: SPACING.md,
    gap: SPACING.sm,
  },
  infoTouchable: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  iconBadge: {
    width: 34,
    height: 34,
    borderRadius: BORDER_RADIUS.full,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SPACING.sm,
  },
  textCol: {
    flex: 1,
  },
  name: {
    fontSize: FONT_SIZES.sm,
    fontWeight: '700',
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
    marginTop: 2,
  },
  dueLabel: {
    fontSize: FONT_SIZES.xs,
    fontWeight: '700',
  },
  dateText: {
    fontSize: FONT_SIZES.xs,
  },
  rightCol: {
    alignItems: 'flex-end',
    gap: SPACING.xs,
  },
  amount: {
    fontSize: FONT_SIZES.sm,
    fontWeight: '800',
  },
  payButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: SPACING.sm,
    paddingVertical: 3,
    borderRadius: BORDER_RADIUS.full,
    borderWidth: 1,
  },
  payButtonText: {
    fontSize: FONT_SIZES.xs,
    fontWeight: '700',
  },
});
