import React from 'react';
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  Switch,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import { useSubscriptions } from '../context/SubscriptionContext';
import { SPACING, FONT_SIZES, CURRENCY_OPTIONS } from '../constants/theme';
import { MainTabScreenProps } from '../navigation/types';
import { Currency } from '../types';
import { formatCurrency } from '../services/currencyService';

export const ProfileScreen: React.FC<MainTabScreenProps<'Profile'>> = ({ navigation }) => {
  const { theme, isDark, toggleTheme } = useTheme();
  const { user, logout } = useAuth();
  const {
    subscriptions,
    selectedCurrency,
    setSelectedCurrency,
    totalMonthlyExpense,
  } = useSubscriptions();

  const handleLogout = (): void => {
    Alert.alert('Çıkış Yap', 'Hesabınızdan çıkmak istediğinize emin misiniz?', [
      { text: 'Vazgeç', style: 'cancel' },
      {
        text: 'Çıkış Yap',
        style: 'destructive',
        onPress: async () => {
          try {
            await logout();
            navigation.replace('Login');
          } catch {
            // Hata yutulur
          }
        },
      },
    ]);
  };

  const displayName = user?.displayName || 'Kullanıcı';
  const email = user?.email || 'Giriş yapılmadı';
  const initials = displayName
    .split(' ')
    .filter(Boolean)
    .map((part) => part[0])
    .join('')
    .substring(0, 2)
    .toUpperCase() || 'K';

  const activeCount = subscriptions.filter((s) => s.isActive).length;

  return (
    <ScrollView style={[styles.screen, { backgroundColor: theme.background }]} contentContainerStyle={styles.content}>
      {/* Profil Başlığı */}
      <View style={[styles.profileCard, { backgroundColor: theme.surface, borderColor: theme.border }]}>
        <View style={[styles.avatarContainer, { backgroundColor: theme.primary }]}>
          <Text style={[styles.avatarText, { color: theme.buttonText }]}>{initials}</Text>
        </View>
        <Text style={[styles.profileName, { color: theme.text }]}>{displayName}</Text>
        <Text style={[styles.profileEmail, { color: theme.textSecondary }]}>{email}</Text>

        <View style={[styles.statsContainer, { borderTopColor: theme.border }]}>
          <View style={styles.statBox}>
            <Text style={[styles.statValue, { color: theme.primary }]}>{activeCount}</Text>
            <Text style={[styles.statLabel, { color: theme.textSecondary }]}>Aktif Abonelik</Text>
          </View>
          <View style={styles.statBox}>
            <Text style={[styles.statValue, { color: theme.primary }]}>
              {formatCurrency(totalMonthlyExpense, selectedCurrency)}
            </Text>
            <Text style={[styles.statLabel, { color: theme.textSecondary }]}>Aylık Toplam</Text>
          </View>
        </View>
      </View>

      {/* Görünüm ve Tercihler */}
      <Text style={[styles.sectionHeading, { color: theme.textSecondary }]}>GÖRÜNÜM VE TERCİHLER</Text>
      <View style={[styles.sectionCard, { backgroundColor: theme.surface, borderColor: theme.border }]}>
        <View style={[styles.settingRow, { borderBottomColor: theme.border }]}>
          <View style={styles.settingInfo}>
            <Text style={[styles.settingTitle, { color: theme.text }]}>Karanlık Tema</Text>
            <Text style={[styles.settingDescription, { color: theme.textSecondary }]}>
              {isDark ? 'Karanlık mod devrede' : 'Aydınlık mod devrede'}
            </Text>
          </View>
          <Switch
            value={isDark}
            onValueChange={toggleTheme}
            trackColor={{ false: theme.border, true: theme.primary }}
            thumbColor={theme.surface}
          />
        </View>

        <View style={styles.settingRow}>
          <View style={styles.settingInfo}>
            <Text style={[styles.settingTitle, { color: theme.text }]}>Rapor Para Birimi</Text>
            <Text style={[styles.settingDescription, { color: theme.textSecondary }]}>
              Tüm harcamalar seçili para birimine çevrilir
            </Text>
          </View>
          <View style={styles.currencyRow}>
            {CURRENCY_OPTIONS.map((curr: Currency) => {
              const isSelected = selectedCurrency === curr;
              return (
                <TouchableOpacity
                  key={curr}
                  style={[
                    styles.currencyChip,
                    {
                      backgroundColor: isSelected ? theme.primary : theme.background,
                      borderColor: isSelected ? theme.primary : theme.border,
                    },
                  ]}
                  onPress={() => setSelectedCurrency(curr)}
                  activeOpacity={0.7}
                >
                  <Text
                    style={[
                      styles.currencyChipText,
                      { color: isSelected ? theme.buttonText : theme.text },
                    ]}
                  >
                    {curr}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>
      </View>

      {/* Sistem Bilgileri */}
      <Text style={[styles.sectionHeading, { color: theme.textSecondary }]}>SİSTEM VE HESAP</Text>
      <View style={[styles.sectionCard, { backgroundColor: theme.surface, borderColor: theme.border }]}>
        <View style={[styles.settingRow, { borderBottomColor: theme.border }]}>
          <Text style={[styles.settingTitle, { color: theme.text }]}>Öğrenci 1 (No1)</Text>
          <Text style={[styles.settingValueText, { color: theme.textSecondary }]}>Hafta 10 Auth & API</Text>
        </View>
        <View style={styles.settingRow}>
          <Text style={[styles.settingTitle, { color: theme.text }]}>Versiyon</Text>
          <Text style={[styles.settingValueText, { color: theme.textSecondary }]}>2.0.0 (Hafta 10)</Text>
        </View>
      </View>

      {/* Çıkış Butonu */}
      <TouchableOpacity
        style={[styles.logoutButton, { borderColor: theme.error }]}
        onPress={handleLogout}
        activeOpacity={0.8}
      >
        <Text style={[styles.logoutButtonText, { color: theme.error }]}>Çıkış Yap</Text>
      </TouchableOpacity>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { padding: SPACING.md, paddingBottom: SPACING.xxl },
  profileCard: {
    alignItems: 'center',
    borderRadius: SPACING.md,
    borderWidth: 1,
    padding: SPACING.lg,
    marginBottom: SPACING.lg,
  },
  avatarContainer: {
    width: 72,
    height: 72,
    borderRadius: 36,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  avatarText: { fontSize: FONT_SIZES.xl, fontWeight: '700' },
  profileName: { fontSize: FONT_SIZES.lg, fontWeight: '700', marginBottom: SPACING.xs },
  profileEmail: { fontSize: FONT_SIZES.sm, marginBottom: SPACING.md },
  statsContainer: {
    flexDirection: 'row',
    width: '100%',
    justifyContent: 'space-around',
    paddingTop: SPACING.md,
    borderTopWidth: 1,
  },
  statBox: { alignItems: 'center' },
  statValue: { fontSize: FONT_SIZES.md, fontWeight: '700' },
  statLabel: { fontSize: FONT_SIZES.xs, marginTop: SPACING.xs },
  sectionHeading: {
    fontSize: FONT_SIZES.xs,
    fontWeight: '700',
    marginBottom: SPACING.sm,
    marginLeft: SPACING.xs,
    letterSpacing: 0.5,
  },
  sectionCard: {
    borderRadius: SPACING.md,
    borderWidth: 1,
    paddingHorizontal: SPACING.md,
    marginBottom: SPACING.lg,
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: SPACING.md,
    borderBottomWidth: 1,
  },
  settingInfo: { flex: 1, marginRight: SPACING.sm },
  settingTitle: { fontSize: FONT_SIZES.md, fontWeight: '500' },
  settingDescription: { fontSize: FONT_SIZES.xs, marginTop: SPACING.xs },
  settingValueText: { fontSize: FONT_SIZES.sm, fontWeight: '500' },
  currencyRow: { flexDirection: 'row', gap: SPACING.xs },
  currencyChip: {
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xs,
    borderRadius: SPACING.xs,
    borderWidth: 1,
  },
  currencyChipText: { fontSize: FONT_SIZES.xs, fontWeight: '600' },
  logoutButton: {
    borderWidth: 1,
    borderRadius: SPACING.sm,
    paddingVertical: SPACING.md,
    alignItems: 'center',
    marginTop: SPACING.sm,
  },
  logoutButtonText: { fontSize: FONT_SIZES.md, fontWeight: '600' },
});
