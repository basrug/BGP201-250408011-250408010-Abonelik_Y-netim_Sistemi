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
import { DetailRowsCard } from '../components/DetailRowsCard';
import { usePaymentSchedule, getDaysUntilDate } from '../utils/paymentDates';
import { formatShortDate } from '../utils/subscriptionHelpers';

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

  const handleSafeBack = (): void => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    } else {
      navigation.navigate('MainTabs', { screen: 'Subscriptions' });
    }
  };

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
            handleSafeBack();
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
        <Ionicons name="alert-circle-outline" size={56} color={theme.textSecondary} />
        <Text style={[styles.notFoundTitle, { color: theme.text }]}>
          Abonelik Bulunamadı
        </Text>
        <Text style={[styles.notFoundDesc, { color: theme.textSecondary }]}>
          Bu abonelik silinmiş veya artık mevcut olmayabilir.
        </Text>
        <TouchableOpacity
          style={[styles.notFoundButton, { backgroundColor: theme.primary }]}
          onPress={handleSafeBack}
          activeOpacity={0.85}
          accessibilityRole="button"
          accessibilityLabel="Abonelik listesine geri dön"
        >
          <Ionicons
            name="arrow-back-outline"
            size={18}
            color={theme.buttonText}
            style={styles.buttonIcon}
          />
          <Text style={[styles.buttonText, { color: theme.buttonText }]}>
            Aboneliklere Dön
          </Text>
        </TouchableOpacity>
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

      <DetailRowsCard subscription={subscription} nextDate={nextDate} />

      <TouchableOpacity
        style={[
          styles.renewButton,
          { backgroundColor: `${theme.success}18`, borderColor: theme.success },
        ]}
        onPress={handleRenewNextPayment}
        activeOpacity={0.85}
        accessibilityRole="button"
        accessibilityLabel="Sonraki ödeme tarihini yenile"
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
        accessibilityRole="button"
        accessibilityLabel={`${subscription.name} aboneliğini düzenle`}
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
        accessibilityRole="button"
        accessibilityLabel={`${subscription.name} aboneliğini sil`}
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
  center: {
    justifyContent: 'center',
    alignItems: 'center',
    padding: SPACING.xl,
    gap: SPACING.sm,
  },
  notFoundTitle: { fontSize: FONT_SIZES.xl, fontWeight: '700', textAlign: 'center' },
  notFoundDesc: {
    fontSize: FONT_SIZES.sm,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: SPACING.md,
  },
  notFoundButton: {
    flexDirection: 'row',
    minHeight: 48,
    paddingHorizontal: SPACING.lg,
    borderRadius: BORDER_RADIUS.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: { padding: SPACING.md, paddingBottom: SPACING.xxl },
  renewButton: {
    flexDirection: 'row',
    minHeight: 48,
    borderWidth: 1.5,
    borderRadius: BORDER_RADIUS.md,
    paddingVertical: SPACING.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.sm,
  },
  editButton: {
    flexDirection: 'row',
    minHeight: 48,
    borderRadius: BORDER_RADIUS.md,
    paddingVertical: SPACING.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.sm,
  },
  deleteButton: {
    flexDirection: 'row',
    minHeight: 48,
    borderWidth: 1.5,
    borderRadius: BORDER_RADIUS.md,
    paddingVertical: SPACING.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonText: { fontSize: FONT_SIZES.md, fontWeight: '700' },
  buttonIcon: { marginRight: SPACING.sm },
});
