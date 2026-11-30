import React from 'react';
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TouchableOpacity,
  Alert,
  Switch,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';
import { useSubscriptions } from '../context/SubscriptionContext';
import { SPACING, FONT_SIZES, BORDER_RADIUS } from '../constants/theme';
import { RootStackScreenProps } from '../navigation/types';
import { SubscriptionCategory } from '../types';

const CATEGORY_COLORS: Record<SubscriptionCategory, string> = {
  Eğlence: '#8338EC',
  Yazılım: '#3A86FF',
  Fatura: '#FB5607',
  Eğitim: '#06D6A0',
  Diğer: '#6C757D',
};

const CURRENCY_SYMBOLS: Record<string, string> = {
  TRY: '₺',
  USD: '$',
  EUR: '€',
};

function getNextPaymentDate(paymentDay: number): Date {
  const today = new Date();
  const year = today.getFullYear();
  const month = today.getMonth();
  let next = new Date(year, month, paymentDay);
  if (next <= today) {
    next = new Date(year, month + 1, paymentDay);
  }
  return next;
}

function formatDate(date: Date): string {
  return date.toLocaleDateString('tr-TR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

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
    <Text style={[styles.rowValue, { color: valueColor }]}>{value}</Text>
  </View>
);

export const SubscriptionDetailScreen: React.FC<
  RootStackScreenProps<'SubscriptionDetail'>
> = ({ route, navigation }) => {
  const { subscriptionId } = route.params;
  const { theme } = useTheme();
  const { subscriptions, deleteSubscription, toggleSubscriptionStatus } =
    useSubscriptions();

  const subscription = subscriptions.find((item) => item.id === subscriptionId);

  const handleDelete = (): void => {
    Alert.alert(
      'Aboneliği Sil',
      `"${subscription?.name}" aboneliğini kalıcı olarak silmek istediğinize emin misiniz?`,
      [
        { text: 'İptal', style: 'cancel' },
        {
          text: 'Sil',
          style: 'destructive',
          onPress: () => {
            deleteSubscription(subscriptionId);
            navigation.goBack();
          },
        },
      ]
    );
  };

  const handleToggleStatus = (): void => {
    toggleSubscriptionStatus(subscriptionId);
  };

  const handleEdit = (): void => {
    navigation.navigate('MainTabs', {
      screen: 'AddSubscription',
      params: { editId: subscriptionId },
    } as never);
  };

  if (!subscription) {
    return (
      <View style={[styles.screen, styles.center, { backgroundColor: theme.colors.background }]}>
        <Ionicons name="alert-circle-outline" size={48} color={theme.colors.textSecondary} />
        <Text style={[styles.notFoundText, { color: theme.colors.text }]}>
          Abonelik bulunamadı.
        </Text>
      </View>
    );
  }

  const catColor = CATEGORY_COLORS[subscription.category] ?? theme.colors.primary;
  const symbol = CURRENCY_SYMBOLS[subscription.currency] ?? subscription.currency;
  const nextDate = getNextPaymentDate(subscription.paymentDay);
  const monthlyAmount =
    subscription.billingCycle === 'yearly'
      ? subscription.amount / 12
      : subscription.amount;

  return (
    <ScrollView
      style={[styles.screen, { backgroundColor: theme.colors.background }]}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      {/* ── Hero Card ────────────────────────── */}
      <View
        style={[
          styles.heroCard,
          { backgroundColor: theme.colors.surface, borderColor: theme.colors.border },
        ]}
      >
        {/* Category badge */}
        <View
          style={[styles.categoryBadge, { backgroundColor: `${catColor}22` }]}
        >
          <View style={[styles.categoryDot, { backgroundColor: catColor }]} />
          <Text style={[styles.categoryBadgeText, { color: catColor }]}>
            {subscription.category}
          </Text>
        </View>

        <Text style={[styles.heroName, { color: theme.colors.text }]}>
          {subscription.name}
        </Text>

        <Text style={[styles.heroAmount, { color: catColor }]}>
          {symbol}
          {subscription.amount.toFixed(2)}
          <Text style={[styles.heroCycle, { color: theme.colors.textSecondary }]}>
            {' '}
            / {subscription.billingCycle === 'monthly' ? 'ay' : 'yıl'}
          </Text>
        </Text>

        {subscription.billingCycle === 'yearly' && (
          <Text style={[styles.monthlyHint, { color: theme.colors.textSecondary }]}>
            Aylık ortalama: {symbol}
            {monthlyAmount.toFixed(2)}
          </Text>
        )}

        {/* Status Toggle */}
        <View
          style={[
            styles.statusRow,
            { borderTopColor: theme.colors.border },
          ]}
        >
          <View>
            <Text style={[styles.statusLabel, { color: theme.colors.text }]}>
              Abonelik Durumu
            </Text>
            <Text
              style={[
                styles.statusSubLabel,
                {
                  color: subscription.isActive
                    ? theme.colors.success
                    : theme.colors.textSecondary,
                },
              ]}
            >
              {subscription.isActive ? 'Aktif' : 'Pasif (duraklatıldı)'}
            </Text>
          </View>
          <Switch
            value={subscription.isActive}
            onValueChange={handleToggleStatus}
            trackColor={{
              false: theme.colors.border,
              true: `${theme.colors.success}80`,
            }}
            thumbColor={
              subscription.isActive ? theme.colors.success : theme.colors.textSecondary
            }
          />
        </View>
      </View>

      {/* ── Detail Rows ──────────────────────── */}
      <View
        style={[
          styles.detailCard,
          { backgroundColor: theme.colors.surface, borderColor: theme.colors.border },
        ]}
      >
        <DetailRow
          label="Para Birimi"
          value={subscription.currency}
          borderColor={theme.colors.border}
          labelColor={theme.colors.textSecondary}
          valueColor={theme.colors.text}
        />
        <DetailRow
          label="Fatura Dönemi"
          value={subscription.billingCycle === 'monthly' ? 'Aylık' : 'Yıllık'}
          borderColor={theme.colors.border}
          labelColor={theme.colors.textSecondary}
          valueColor={theme.colors.text}
        />
        <DetailRow
          label="Ödeme Günü"
          value={`Her ayın ${subscription.paymentDay}. günü`}
          borderColor={theme.colors.border}
          labelColor={theme.colors.textSecondary}
          valueColor={theme.colors.text}
        />
        <DetailRow
          label="Sonraki Ödeme"
          value={formatDate(nextDate)}
          borderColor={theme.colors.border}
          labelColor={theme.colors.textSecondary}
          valueColor={theme.colors.primary}
          isLast={!subscription.notes}
        />
        {subscription.notes ? (
          <DetailRow
            label="Notlar"
            value={subscription.notes}
            borderColor={theme.colors.border}
            labelColor={theme.colors.textSecondary}
            valueColor={theme.colors.text}
            isLast
          />
        ) : null}
      </View>

      {/* ── Action Buttons ───────────────────── */}
      <TouchableOpacity
        style={[styles.editButton, { backgroundColor: theme.colors.primary }]}
        onPress={handleEdit}
        activeOpacity={0.85}
      >
        <Ionicons
          name="pencil-outline"
          size={18}
          color={theme.colors.buttonText}
          style={styles.buttonIcon}
        />
        <Text style={[styles.editButtonText, { color: theme.colors.buttonText }]}>
          Düzenle
        </Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={[styles.deleteButton, { borderColor: theme.colors.error }]}
        onPress={handleDelete}
        activeOpacity={0.85}
      >
        <Ionicons
          name="trash-outline"
          size={18}
          color={theme.colors.error}
          style={styles.buttonIcon}
        />
        <Text style={[styles.deleteButtonText, { color: theme.colors.error }]}>
          Aboneliği Sil
        </Text>
      </TouchableOpacity>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  center: {
    justifyContent: 'center',
    alignItems: 'center',
    gap: SPACING.md,
  },
  notFoundText: {
    fontSize: FONT_SIZES.lg,
    fontWeight: '600',
  },
  content: {
    padding: SPACING.md,
    paddingBottom: SPACING.xxl,
  },
  heroCard: {
    borderRadius: BORDER_RADIUS.lg,
    borderWidth: 1,
    padding: SPACING.lg,
    marginBottom: SPACING.md,
  },
  categoryBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    paddingHorizontal: SPACING.sm,
    paddingVertical: 4,
    borderRadius: BORDER_RADIUS.full,
    marginBottom: SPACING.sm,
  },
  categoryDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: SPACING.xs,
  },
  categoryBadgeText: {
    fontSize: FONT_SIZES.xs,
    fontWeight: '700',
  },
  heroName: {
    fontSize: FONT_SIZES.xxl,
    fontWeight: '800',
    marginBottom: SPACING.xs,
  },
  heroAmount: {
    fontSize: FONT_SIZES.xl,
    fontWeight: '800',
  },
  heroCycle: {
    fontSize: FONT_SIZES.md,
    fontWeight: '500',
  },
  monthlyHint: {
    fontSize: FONT_SIZES.xs,
    marginTop: SPACING.xs,
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: SPACING.md,
    paddingTop: SPACING.md,
    borderTopWidth: 1,
  },
  statusLabel: {
    fontSize: FONT_SIZES.sm,
    fontWeight: '600',
  },
  statusSubLabel: {
    fontSize: FONT_SIZES.xs,
    fontWeight: '500',
    marginTop: 2,
  },
  detailCard: {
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
  rowLabel: {
    fontSize: FONT_SIZES.sm,
    fontWeight: '500',
    flex: 1,
  },
  rowValue: {
    fontSize: FONT_SIZES.sm,
    fontWeight: '700',
    flex: 1,
    textAlign: 'right',
  },
  editButton: {
    flexDirection: 'row',
    borderRadius: BORDER_RADIUS.md,
    paddingVertical: SPACING.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.sm,
  },
  editButtonText: {
    fontSize: FONT_SIZES.md,
    fontWeight: '700',
  },
  deleteButton: {
    flexDirection: 'row',
    borderWidth: 1.5,
    borderRadius: BORDER_RADIUS.md,
    paddingVertical: SPACING.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  deleteButtonText: {
    fontSize: FONT_SIZES.md,
    fontWeight: '700',
  },
  buttonIcon: {
    marginRight: SPACING.sm,
  },
});
