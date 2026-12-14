import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  Switch,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import { useSubscriptions } from '../context/SubscriptionContext';
import {
  SPACING,
  FONT_SIZES,
  BORDER_RADIUS,
  CURRENCY_OPTIONS,
  REMINDER_DAY_OPTIONS,
} from '../constants/theme';
import { MainTabScreenProps } from '../navigation/types';
import { Currency, ExportFormat, ReminderLeadDays } from '../types';
import { formatCurrency } from '../services/currencyService';
import { exportSubscriptions } from '../services/exportService';

export const ProfileScreen: React.FC<MainTabScreenProps<'Profile'>> = ({ navigation }) => {
  const { theme, isDark, toggleTheme } = useTheme();
  const { user, logout, resetPassword } = useAuth();
  const {
    subscriptions, selectedCurrency, setSelectedCurrency, exchangeRates,
    refreshExchangeRates, isRefreshingRates, totalMonthlyExpense, reminderSettings,
    toggleReminders, setReminderDaysBefore, scheduledRemindersCount,
    resetAllData, error, clearError,
  } = useSubscriptions();
  const [isResettingPassword, setIsResettingPassword] = useState<boolean>(false);

  const handleToggleReminders = async (enabled: boolean): Promise<void> => {
    const ok = await toggleReminders(enabled);
    if (enabled && !ok) {
      Alert.alert('Bildirim İzni Gerekli', 'Hatırlatıcılar için cihaz ayarlarından bildirim izni veriniz.');
    }
  };

  const handleRefreshRates = async (): Promise<void> => {
    const updated = await refreshExchangeRates();
    const msg = updated.source === 'api'
      ? 'Güncel döviz kurları başarıyla alındı.'
      : 'İnternet bağlantısı kurulamadı, önbellekteki kurlar kullanılıyor.';
    Alert.alert('Döviz Kurları', msg);
  };

  const runExport = async (format: ExportFormat): Promise<void> => {
    try {
      await exportSubscriptions(subscriptions, format, selectedCurrency, totalMonthlyExpense);
    } catch (err) {
      Alert.alert('Dışa Aktarma', err instanceof Error ? err.message : 'Paylaşım başarısız.');
    }
  };

  const handleExportPress = (): void => {
    if (subscriptions.length === 0) {
      Alert.alert('Bilgi', 'Dışa aktarılacak kayıtlı abonelik bulunmuyor.');
      return;
    }
    Alert.alert('Verileri Dışa Aktar', 'Paylaşmak istediğiniz formatı seçin:', [
      { text: 'Vazgeç', style: 'cancel' },
      { text: 'Okunabilir Özet', onPress: () => runExport('summary') },
      { text: 'CSV', onPress: () => runExport('csv') },
      { text: 'JSON', onPress: () => runExport('json') },
    ]);
  };

  const handlePasswordReset = (): void => {
    if (!user?.email) {
      Alert.alert('Hata', 'Aktif kullanıcı e-posta bilgisi bulunamadı.');
      return;
    }
    Alert.alert('Şifre Sıfırlama', `${user.email} adresine sıfırlama bağlantısı gönderilsin mi?`, [
      { text: 'İptal', style: 'cancel' },
      {
        text: 'Gönder',
        onPress: async () => {
          setIsResettingPassword(true);
          try {
            await resetPassword(user.email);
            Alert.alert('Başarılı', 'Şifre sıfırlama bağlantısı e-postanıza gönderildi.');
          } catch (err) {
            Alert.alert('Hata', err instanceof Error ? err.message : 'İşlem başarısız.');
          } finally {
            setIsResettingPassword(false);
          }
        },
      },
    ]);
  };

  const handleResetDataPress = (): void => {
    Alert.alert('Tüm Verileri Sıfırla', 'Abonelik verilerinizi temizleyebilir veya örnek test verisi yükleyebilirsiniz.', [
      { text: 'Vazgeç', style: 'cancel' },
      {
        text: 'Örnek Veri Yükle',
        onPress: async () => {
          await resetAllData(true);
          Alert.alert('Tamamlandı', 'Örnek abonelik verileri yeniden yüklendi.');
        },
      },
      {
        text: 'Tümünü Sil',
        style: 'destructive',
        onPress: async () => {
          await resetAllData(false);
          Alert.alert('Tamamlandı', 'Tüm yerel abonelik verileri sıfırlandı.');
        },
      },
    ]);
  };

  const handleLogout = (): void => {
    Alert.alert('Çıkış Yap', 'Hesabınızdan çıkmak istediğinize emin misiniz?', [
      { text: 'Vazgeç', style: 'cancel' },
      {
        text: 'Çıkış Yap',
        style: 'destructive',
        onPress: async () => {
          await logout();
          navigation.replace('Login');
        },
      },
    ]);
  };

  const displayName = user?.displayName || 'Kullanıcı';
  const email = user?.email || 'Giriş yapılmadı';
  const initials = displayName.split(' ').filter(Boolean).map((p) => p[0]).join('').substring(0, 2).toUpperCase() || 'K';
  const activeCount = subscriptions.filter((s) => s.isActive).length;

  return (
    <ScrollView style={[styles.screen, { backgroundColor: theme.background }]} contentContainerStyle={styles.content}>
      {error ? (
        <View style={[styles.errorBanner, { backgroundColor: theme.surface, borderColor: theme.error }]}>
          <Text style={[styles.errorText, { color: theme.error }]}>{error}</Text>
          <TouchableOpacity onPress={clearError}><Text style={[styles.linkLabel, { color: theme.primary }]}>Kapat</Text></TouchableOpacity>
        </View>
      ) : null}

      <View style={[styles.profileCard, { backgroundColor: theme.surface, borderColor: theme.border }]}>
        <View style={[styles.avatar, { backgroundColor: theme.primary }]}><Text style={[styles.avatarText, { color: theme.buttonText }]}>{initials}</Text></View>
        <Text style={[styles.profileName, { color: theme.text }]}>{displayName}</Text>
        <Text style={[styles.profileEmail, { color: theme.textSecondary }]}>{email}</Text>
        <View style={[styles.statsRow, { borderTopColor: theme.border }]}>
          <View style={styles.statBox}>
            <Text style={[styles.statVal, { color: theme.primary }]}>{activeCount}</Text>
            <Text style={[styles.statLbl, { color: theme.textSecondary }]}>Aktif Abonelik</Text>
          </View>
          <View style={styles.statBox}>
            <Text style={[styles.statVal, { color: theme.primary }]}>{formatCurrency(totalMonthlyExpense, selectedCurrency)}</Text>
            <Text style={[styles.statLbl, { color: theme.textSecondary }]}>Aylık Toplam</Text>
          </View>
        </View>
      </View>

      <Text style={[styles.heading, { color: theme.textSecondary }]}>GÖRÜNÜM VE DÖVİZ KURLARI</Text>
      <View style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border }]}>
        <View style={[styles.row, { borderBottomColor: theme.border }]}>
          <View style={styles.rowInfo}>
            <Text style={[styles.rowTitle, { color: theme.text }]}>Karanlık Tema</Text>
            <Text style={[styles.rowDesc, { color: theme.textSecondary }]}>{isDark ? 'Karanlık mod devrede' : 'Aydınlık mod devrede'}</Text>
          </View>
          <Switch value={isDark} onValueChange={toggleTheme} trackColor={{ false: theme.border, true: theme.primary }} thumbColor={theme.surface} />
        </View>
        <View style={[styles.row, { borderBottomColor: theme.border }]}>
          <View style={styles.rowInfo}>
            <Text style={[styles.rowTitle, { color: theme.text }]}>Rapor Para Birimi</Text>
            <Text style={[styles.rowDesc, { color: theme.textSecondary }]}>Toplam gider bu birimde gösterilir</Text>
          </View>
          <View style={styles.chipGroup}>
            {CURRENCY_OPTIONS.map((curr: Currency) => (
              <TouchableOpacity key={curr} style={[styles.chip, { backgroundColor: selectedCurrency === curr ? theme.primary : theme.background, borderColor: selectedCurrency === curr ? theme.primary : theme.border }]} onPress={() => setSelectedCurrency(curr)}>
                <Text style={[styles.chipText, { color: selectedCurrency === curr ? theme.buttonText : theme.text }]}>{curr}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
        <View style={styles.rowLast}>
          <View style={styles.rowInfo}>
            <Text style={[styles.rowTitle, { color: theme.text }]}>Kur Güncelleme</Text>
            <Text style={[styles.rowDesc, { color: theme.textSecondary }]}>Son: {exchangeRates.lastUpdated || 'Bilinmiyor'}</Text>
          </View>
          <TouchableOpacity style={[styles.actionBtn, { borderColor: theme.primary }]} onPress={handleRefreshRates} disabled={isRefreshingRates}>
            {isRefreshingRates ? <ActivityIndicator size="small" color={theme.primary} /> : <Text style={[styles.actionBtnText, { color: theme.primary }]}>Kurları Güncelle</Text>}
          </TouchableOpacity>
        </View>
      </View>

      <Text style={[styles.heading, { color: theme.textSecondary }]}>ÖDEME HATIRLATICILARI</Text>
      <View style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border }]}>
        <View style={[styles.row, { borderBottomColor: theme.border }]}>
          <View style={styles.rowInfo}>
            <Text style={[styles.rowTitle, { color: theme.text }]}>Ödeme Hatırlatıcıları</Text>
            <Text style={[styles.rowDesc, { color: theme.textSecondary }]}>{reminderSettings.enabled ? `${scheduledRemindersCount} aktif abonelik için planlandı` : 'Ödeme gününden önce yerel bildirim al'}</Text>
          </View>
          <Switch value={reminderSettings.enabled} onValueChange={handleToggleReminders} trackColor={{ false: theme.border, true: theme.primary }} thumbColor={theme.surface} />
        </View>
        <View style={styles.rowLast}>
          <View style={styles.rowInfo}>
            <Text style={[styles.rowTitle, { color: theme.text }]}>Hatırlatma Zamanı</Text>
            <Text style={[styles.rowDesc, { color: theme.textSecondary }]}>Ödemeden kaç gün önce</Text>
          </View>
          <View style={styles.chipGroup}>
            {REMINDER_DAY_OPTIONS.map((days: ReminderLeadDays) => (
              <TouchableOpacity key={days} style={[styles.chip, { backgroundColor: reminderSettings.daysBefore === days ? theme.primary : theme.background, borderColor: reminderSettings.daysBefore === days ? theme.primary : theme.border }]} onPress={() => setReminderDaysBefore(days)}>
                <Text style={[styles.chipText, { color: reminderSettings.daysBefore === days ? theme.buttonText : theme.text }]}>{days} gün</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </View>

      <Text style={[styles.heading, { color: theme.textSecondary }]}>VERİ VE HESAP İŞLEMLERİ</Text>
      <View style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border }]}>
        <TouchableOpacity style={[styles.row, { borderBottomColor: theme.border }]} onPress={handleExportPress}>
          <View style={styles.rowInfo}>
            <Text style={[styles.rowTitle, { color: theme.text }]}>Verileri Dışa Aktar / Paylaş</Text>
            <Text style={[styles.rowDesc, { color: theme.textSecondary }]}>Özet metin, CSV veya JSON olarak paylaş</Text>
          </View>
          <Text style={[styles.linkLabel, { color: theme.primary }]}>Paylaş</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.row, { borderBottomColor: theme.border }]} onPress={handlePasswordReset} disabled={isResettingPassword}>
          <View style={styles.rowInfo}>
            <Text style={[styles.rowTitle, { color: theme.text }]}>Şifre Sıfırlama</Text>
            <Text style={[styles.rowDesc, { color: theme.textSecondary }]}>E-postanıza sıfırlama bağlantısı gönderin</Text>
          </View>
          {isResettingPassword ? <ActivityIndicator size="small" color={theme.primary} /> : <Text style={[styles.linkLabel, { color: theme.primary }]}>Gönder</Text>}
        </TouchableOpacity>
        <TouchableOpacity style={styles.rowLast} onPress={handleResetDataPress}>
          <View style={styles.rowInfo}>
            <Text style={[styles.rowTitle, { color: theme.error }]}>Tüm Verileri Sıfırla</Text>
            <Text style={[styles.rowDesc, { color: theme.textSecondary }]}>Yerel verileri temizle veya örnek veri yükle</Text>
          </View>
          <Text style={[styles.linkLabel, { color: theme.error }]}>Sıfırla</Text>
        </TouchableOpacity>
      </View>

      <Text style={[styles.heading, { color: theme.textSecondary }]}>UYGULAMA HAKKINDA</Text>
      <View style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border }]}>
        <View style={[styles.row, { borderBottomColor: theme.border }]}>
          <Text style={[styles.rowTitle, { color: theme.text }]}>Sürüm</Text>
          <Text style={[styles.rowDesc, { color: theme.textSecondary }]}>v1.0.0 (Teslim Sürümü)</Text>
        </View>
        <View style={styles.rowLast}>
          <Text style={[styles.rowTitle, { color: theme.text }]}>Proje</Text>
          <Text style={[styles.rowDesc, { color: theme.textSecondary }]}>BGP 201 Abonelik Yönetim Sistemi</Text>
        </View>
      </View>

      <TouchableOpacity style={[styles.logoutBtn, { borderColor: theme.error }]} onPress={handleLogout}>
        <Text style={[styles.logoutText, { color: theme.error }]}>Çıkış Yap</Text>
      </TouchableOpacity>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { padding: SPACING.md, paddingBottom: SPACING.xxl },
  errorBanner: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderWidth: 1, borderRadius: BORDER_RADIUS.sm, padding: SPACING.sm, marginBottom: SPACING.md },
  errorText: { flex: 1, fontSize: FONT_SIZES.xs, marginRight: SPACING.sm },
  profileCard: { alignItems: 'center', borderRadius: BORDER_RADIUS.lg, borderWidth: 1, padding: SPACING.lg, marginBottom: SPACING.lg },
  avatar: { width: 72, height: 72, borderRadius: BORDER_RADIUS.full, justifyContent: 'center', alignItems: 'center', marginBottom: SPACING.sm },
  avatarText: { fontSize: FONT_SIZES.xl, fontWeight: '700' },
  profileName: { fontSize: FONT_SIZES.lg, fontWeight: '700', marginBottom: SPACING.xs },
  profileEmail: { fontSize: FONT_SIZES.sm, marginBottom: SPACING.md },
  statsRow: { flexDirection: 'row', width: '100%', justifyContent: 'space-around', paddingTop: SPACING.md, borderTopWidth: 1 },
  statBox: { alignItems: 'center' },
  statVal: { fontSize: FONT_SIZES.md, fontWeight: '700' },
  statLbl: { fontSize: FONT_SIZES.xs, marginTop: SPACING.xs },
  heading: { fontSize: FONT_SIZES.xs, fontWeight: '700', marginBottom: SPACING.sm, marginLeft: SPACING.xs, letterSpacing: 0.5 },
  card: { borderRadius: BORDER_RADIUS.lg, borderWidth: 1, paddingHorizontal: SPACING.md, marginBottom: SPACING.lg },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: SPACING.md, borderBottomWidth: 1 },
  rowLast: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: SPACING.md },
  rowInfo: { flex: 1, marginRight: SPACING.sm },
  rowTitle: { fontSize: FONT_SIZES.md, fontWeight: '500' },
  rowDesc: { fontSize: FONT_SIZES.xs, marginTop: SPACING.xs },
  chipGroup: { flexDirection: 'row', gap: SPACING.xs },
  chip: { paddingHorizontal: SPACING.sm, paddingVertical: SPACING.xs, borderRadius: BORDER_RADIUS.xs, borderWidth: 1 },
  chipText: { fontSize: FONT_SIZES.xs, fontWeight: '600' },
  actionBtn: { borderWidth: 1, borderRadius: BORDER_RADIUS.sm, paddingHorizontal: SPACING.sm, paddingVertical: SPACING.xs, minWidth: 96, alignItems: 'center' },
  actionBtnText: { fontSize: FONT_SIZES.xs, fontWeight: '600' },
  linkLabel: { fontSize: FONT_SIZES.sm, fontWeight: '600' },
  logoutBtn: { borderWidth: 1, borderRadius: BORDER_RADIUS.sm, paddingVertical: SPACING.md, alignItems: 'center', marginTop: SPACING.xs },
  logoutText: { fontSize: FONT_SIZES.md, fontWeight: '600' },
});
