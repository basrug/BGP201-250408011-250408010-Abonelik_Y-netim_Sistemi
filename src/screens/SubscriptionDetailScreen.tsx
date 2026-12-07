import React from 'react';
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';
import { useSubscriptions } from '../context/SubscriptionContext';
import { SPACING, FONT_SIZES, BORDER_RADIUS } from '../constants/theme';
import { RootStackScreenProps } from '../navigation/types';
import { DetailHeroCard } from '../components/DetailHeroCard';
import { DetailProjectionCard } from '../components/DetailProjectionCard';
import { usePaymentSchedule, getDaysUntilDate } from '../utils/paymentDates';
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
    <Text style={[styles.rowValue, { color: valueColor }]}>{value}</Text>
  </View>
);

export const SubscriptionDetailScreen: React.FC<
  RootStackScreenProps<'SubscriptionDetail'>
> = ({ route, navigation }) => {
  const { subscriptionId } = route.params;
  const { theme } = useTheme();
  const {
    subscriptions,
    deleteSubscription,
    toggleSubscriptionStatus,
    selectedCurrency,
    convertAmount,
  } = useSubscriptions();
  const { getNextDate, getPaidCount, markAsPaid } = usePaymentSchedule();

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

  const handleEdit = (): void => {
    navigation.navigate('MainTabs', {
      screen: 'AddSubscription',
      params: { editId: subscriptionId },
    } as never);
  };

  const handleRenewNextPayment = async (): Promise<void> => {
    if (!subscription) return;
    const nextDate = await markAsPaid(subscription);
    const cycleLabel = subscription.billingCycle === 'yearly' ? '1 yıl' : '1 ay';
    Alert.alert(
      'Ödeme Yenilendi',
      `Sonraki ödeme tarihi ${cycleLabel} ileri (${formatShortDate(nextDate)}) güncellendi.`
    );
  };

  if (!subscription) {
    return (
      <View style={[styles.screen, styles.center, { backgroundColor: theme.background }]}>
        <Ionicons name="alert-circle-outline" size={48} color={theme.textSecondary} />
        <Text style={[styles.notFoundText, { color: theme.text }]}>
          Abonelik bulunamadı.
        </Text>
      </View>
    );
  }

  const nextDate = getNextDate(subscription);
  const daysRemaining = getDaysUntilDate(nextDate);
  const paidCount = getPaidCount(subscription.id);

  return (
    <ScrollView
      style={[styles.screen, { backgroundColor: theme.background }]}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <DetailHeroCard
        subscription={subscription}
        daysRemaining={daysRemaining}
        selectedCurrency={selectedCurrency}
        convertAmount={convertAmount}
        onToggleStatus={() => toggleSubscriptionStatus(subscriptionId)}
      />

      <DetailProjectionCard
        subscription={subscription}
        paidCount={paidCount}
        selectedCurrency={selectedCurrency}
        convertAmount={convertAmount}
      />

      <View
        style={[
          styles.detailCard,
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

      <TouchableOpacity
        style={[
          styles.renewButton,
          { backgroundColor: `${theme.success}18`, borderColor: theme.success },
        ]}
        onPress={handleRenewNextPayment}
        activeOpacity={0.85}
      >
        <Ionicons
          name="refresh-circle-outline"
          size={20}
          color={theme.success}
          style={styles.buttonIcon}
        />
        <Text style={[styles.buttonText, { color: theme.success }]}>
          Sonraki Ödemeyi Yenile
        </Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={[styles.editButton, { backgroundColor: theme.primary }]}
        onPress={handleEdit}
        activeOpacity={0.85}
      >
        <Ionicons
          name="pencil-outline"
          size={18}
          color={theme.buttonText}
          style={styles.buttonIcon}
        />
        <Text style={[styles.buttonText, { color: theme.buttonText }]}>Düzenle</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={[styles.deleteButton, { borderColor: theme.error }]}
        onPress={handleDelete}
        activeOpacity={0.85}
      >
        <Ionicons
          name="trash-outline"
          size={18}
          color={theme.error}
          style={styles.buttonIcon}
        />
        <Text style={[styles.buttonText, { color: theme.error }]}>Aboneliği Sil</Text>
      </TouchableOpacity>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  screen: { flex: 1 },
  center: { justifyContent: 'center', alignItems: 'center', gap: SPACING.md },
  notFoundText: { fontSize: FONT_SIZES.lg, fontWeight: '600' },
  content: { padding: SPACING.md, paddingBottom: SPACING.xxl },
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
  rowLabel: { fontSize: FONT_SIZES.sm, fontWeight: '500', flex: 1 },
  rowValue: { fontSize: FONT_SIZES.sm, fontWeight: '700', flex: 1, textAlign: 'right' },
  renewButton: {
    flexDirection: 'row',
    borderWidth: 1.5,
    borderRadius: BORDER_RADIUS.md,
    paddingVertical: SPACING.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.sm,
  },
  editButton: {
    flexDirection: 'row',
    borderRadius: BORDER_RADIUS.md,
    paddingVertical: SPACING.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.sm,
  },
  deleteButton: {
    flexDirection: 'row',
    borderWidth: 1.5,
    borderRadius: BORDER_RADIUS.md,
    paddingVertical: SPACING.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonText: { fontSize: FONT_SIZES.md, fontWeight: '700' },
  buttonIcon: { marginRight: SPACING.sm },
});
