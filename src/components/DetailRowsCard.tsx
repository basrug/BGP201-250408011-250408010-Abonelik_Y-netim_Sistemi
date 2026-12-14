import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Subscription } from '../types';
import { useTheme } from '../context/ThemeContext';
import { SPACING, FONT_SIZES, BORDER_RADIUS } from '../constants/theme';
import { formatShortDate } from '../utils/subscriptionHelpers';

interface DetailRowProps {
  label: string;
  value: string;
  borderColor: string;
  labelColor: string;
  valueColor: string;
  isLast?: boolean;
}

const DetailRow: React.FC<DetailRowProps> = ({
  label,
  value,
  borderColor,
  labelColor,
  valueColor,
  isLast,
}) => (
  <View
    style={[
      styles.detailRow,
      !isLast && { borderBottomWidth: 1, borderBottomColor: borderColor },
    ]}
  >
    <Text style={[styles.rowLabel, { color: labelColor }]}>{label}</Text>
    <Text
      style={[styles.rowValue, { color: valueColor }]}
      numberOfLines={2}
      ellipsizeMode="tail"
    >
      {value}
    </Text>
  </View>
);

export interface DetailRowsCardProps {
  subscription: Subscription;
  nextDate: Date;
}

export const DetailRowsCard: React.FC<DetailRowsCardProps> = ({
  subscription,
  nextDate,
}) => {
  const { theme } = useTheme();

  return (
    <View
      style={[
        styles.card,
        { backgroundColor: theme.surface, borderColor: theme.border },
      ]}
    >
      <DetailRow
        label="Para Birimi"
        value={subscription.currency}
        borderColor={theme.border}
        labelColor={theme.textSecondary}
        valueColor={theme.text}
      />
      <DetailRow
        label="Fatura Dönemi"
        value={subscription.billingCycle === 'monthly' ? 'Aylık' : 'Yıllık'}
        borderColor={theme.border}
        labelColor={theme.textSecondary}
        valueColor={theme.text}
      />
      <DetailRow
        label="Ödeme Günü"
        value={`Her ayın ${subscription.paymentDay}. günü`}
        borderColor={theme.border}
        labelColor={theme.textSecondary}
        valueColor={theme.text}
      />
      <DetailRow
        label="Sonraki Ödeme"
        value={formatShortDate(nextDate)}
        borderColor={theme.border}
        labelColor={theme.textSecondary}
        valueColor={theme.primary}
        isLast={!subscription.notes}
      />
      {subscription.notes ? (
        <DetailRow
          label="Notlar"
          value={subscription.notes}
          borderColor={theme.border}
          labelColor={theme.textSecondary}
          valueColor={theme.text}
          isLast
        />
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    borderRadius: BORDER_RADIUS.md,
    borderWidth: 1,
    marginBottom: SPACING.md,
    overflow: 'hidden',
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.md,
  },
  rowLabel: { fontSize: FONT_SIZES.sm, fontWeight: '500', flex: 1 },
  rowValue: { fontSize: FONT_SIZES.sm, fontWeight: '700', flex: 1, textAlign: 'right' },
});
