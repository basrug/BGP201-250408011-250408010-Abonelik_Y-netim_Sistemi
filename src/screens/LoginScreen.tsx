import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import { SPACING, FONT_SIZES, BORDER_RADIUS } from '../constants/theme';
import { RootStackScreenProps } from '../navigation/types';

export const LoginScreen: React.FC<RootStackScreenProps<'Login'>> = ({ navigation }) => {
  const { theme } = useTheme();
  const { login, loginAsDemo, resetPassword } = useAuth();
  const [email, setEmail] = useState<string>('');
  const [password, setPassword] = useState<string>('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [isResetMode, setIsResetMode] = useState<boolean>(false);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  const clearMessages = (): void => {
    if (errorMessage) setErrorMessage(null);
    if (successMessage) setSuccessMessage(null);
  };

  const handleLogin = async (): Promise<void> => {
    clearMessages();
    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      setErrorMessage('Lütfen e-posta adresinizi giriniz.');
      return;
    }
    if (!password) {
      setErrorMessage('Lütfen şifrenizi giriniz.');
      return;
    }

    setIsSubmitting(true);
    try {
      await login(trimmedEmail, password);
      navigation.replace('MainTabs');
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Giriş yapılamadı.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handlePasswordReset = async (): Promise<void> => {
    clearMessages();
    const trimmedEmail = email.trim();
    if (!trimmedEmail || !trimmedEmail.includes('@')) {
      setErrorMessage('Lütfen geçerli bir e-posta adresi giriniz.');
      return;
    }

    setIsSubmitting(true);
    try {
      await resetPassword(trimmedEmail);
      setSuccessMessage('Şifre sıfırlama bağlantısı e-posta adresinize gönderildi.');
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Şifre sıfırlama başarısız.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDemoLogin = async (): Promise<void> => {
    clearMessages();
    setIsSubmitting(true);
    try {
      await loginAsDemo();
      navigation.replace('MainTabs');
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Demo girişi başarısız.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const toggleResetMode = (enabled: boolean): void => {
    clearMessages();
    setIsResetMode(enabled);
  };

  return (
    <KeyboardAvoidingView
      style={[styles.screen, { backgroundColor: theme.background }]}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
        <View style={styles.headerContainer}>
          <Text style={[styles.appTitle, { color: theme.primary }]}>Abonelik Sistemi</Text>
          <Text style={[styles.subtitle, { color: theme.textSecondary }]}>
            {isResetMode
              ? 'Şifre sıfırlama bağlantısı almak için e-posta adresinizi girin'
              : 'Tüm aboneliklerinizi tek merkezden takip edin'}
          </Text>
        </View>

        <View style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border }]}>
          {errorMessage ? (
            <View style={[styles.feedbackBox, { borderColor: theme.error, backgroundColor: theme.background }]}>
              <Text style={[styles.feedbackText, { color: theme.error }]}>{errorMessage}</Text>
            </View>
          ) : null}

          {successMessage ? (
            <View style={[styles.feedbackBox, { borderColor: theme.success, backgroundColor: theme.background }]}>
              <Text style={[styles.feedbackText, { color: theme.success }]}>{successMessage}</Text>
            </View>
          ) : null}

          <View style={styles.fieldGroup}>
            <Text style={[styles.label, { color: theme.text }]}>E-Posta Adresi</Text>
            <TextInput
              style={[styles.input, { backgroundColor: theme.inputBackground, borderColor: theme.border, color: theme.text }]}
              value={email}
              onChangeText={(text) => {
                setEmail(text);
                clearMessages();
              }}
              placeholder="ornek@mail.com"
              placeholderTextColor={theme.textSecondary}
              keyboardType="email-address"
              autoCapitalize="none"
              editable={!isSubmitting}
            />
          </View>

          {!isResetMode ? (
            <>
              <View style={styles.fieldGroup}>
                <Text style={[styles.label, { color: theme.text }]}>Şifre</Text>
                <TextInput
                  style={[styles.input, { backgroundColor: theme.inputBackground, borderColor: theme.border, color: theme.text }]}
                  value={password}
                  onChangeText={(text) => {
                    setPassword(text);
                    clearMessages();
                  }}
                  placeholder="••••••••"
                  placeholderTextColor={theme.textSecondary}
                  secureTextEntry
                  editable={!isSubmitting}
                />
              </View>

              <TouchableOpacity
                style={styles.forgotButton}
                onPress={() => toggleResetMode(true)}
                disabled={isSubmitting}
              >
                <Text style={[styles.forgotText, { color: theme.primary }]}>Şifremi Unuttum?</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.primaryButton, { backgroundColor: theme.primary }]}
                onPress={handleLogin}
                disabled={isSubmitting}
                activeOpacity={0.8}
              >
                {isSubmitting ? (
                  <ActivityIndicator size="small" color={theme.buttonText} />
                ) : (
                  <Text style={[styles.primaryButtonText, { color: theme.buttonText }]}>Giriş Yap</Text>
                )}
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.secondaryButton, { borderColor: theme.primary }]}
                onPress={handleDemoLogin}
                disabled={isSubmitting}
                activeOpacity={0.8}
              >
                <Text style={[styles.secondaryButtonText, { color: theme.primary }]}>Demo Modunda Giriş</Text>
              </TouchableOpacity>
            </>
          ) : (
            <>
              <TouchableOpacity
                style={[styles.primaryButton, { backgroundColor: theme.primary }]}
                onPress={handlePasswordReset}
                disabled={isSubmitting}
                activeOpacity={0.8}
              >
                {isSubmitting ? (
                  <ActivityIndicator size="small" color={theme.buttonText} />
                ) : (
                  <Text style={[styles.primaryButtonText, { color: theme.buttonText }]}>
                    Sıfırlama Bağlantısı Gönder
                  </Text>
                )}
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.secondaryButton, { borderColor: theme.border }]}
                onPress={() => toggleResetMode(false)}
                disabled={isSubmitting}
                activeOpacity={0.8}
              >
                <Text style={[styles.secondaryButtonText, { color: theme.text }]}>Giriş Ekranına Dön</Text>
              </TouchableOpacity>
            </>
          )}
        </View>

        <View style={styles.footerContainer}>
          <Text style={[styles.footerText, { color: theme.textSecondary }]}>Henüz hesabınız yok mu? </Text>
          <TouchableOpacity onPress={() => navigation.navigate('Register')} disabled={isSubmitting}>
            <Text style={[styles.linkText, { color: theme.primary }]}>Kayıt Olun</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  screen: { flex: 1 },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.xl,
  },
  headerContainer: { alignItems: 'center', marginBottom: SPACING.xl },
  appTitle: { fontSize: FONT_SIZES.xxl, fontWeight: '700', marginBottom: SPACING.xs },
  subtitle: { fontSize: FONT_SIZES.sm, textAlign: 'center' },
  card: { borderRadius: BORDER_RADIUS.lg, borderWidth: 1, padding: SPACING.lg },
  feedbackBox: { borderWidth: 1, borderRadius: BORDER_RADIUS.sm, padding: SPACING.sm, marginBottom: SPACING.md },
  feedbackText: { fontSize: FONT_SIZES.xs, fontWeight: '500', textAlign: 'center' },
  fieldGroup: { marginBottom: SPACING.md },
  label: { fontSize: FONT_SIZES.sm, fontWeight: '600', marginBottom: SPACING.xs },
  input: {
    borderWidth: 1,
    borderRadius: BORDER_RADIUS.sm,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    fontSize: FONT_SIZES.md,
  },
  forgotButton: { alignSelf: 'flex-end', marginBottom: SPACING.sm },
  forgotText: { fontSize: FONT_SIZES.xs, fontWeight: '600' },
  primaryButton: {
    borderRadius: BORDER_RADIUS.sm,
    paddingVertical: SPACING.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: SPACING.sm,
    minHeight: 48,
  },
  primaryButtonText: { fontSize: FONT_SIZES.md, fontWeight: '600' },
  secondaryButton: {
    borderWidth: 1,
    borderRadius: BORDER_RADIUS.sm,
    paddingVertical: SPACING.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: SPACING.sm,
    minHeight: 48,
  },
  secondaryButtonText: { fontSize: FONT_SIZES.md, fontWeight: '600' },
  footerContainer: { flexDirection: 'row', justifyContent: 'center', marginTop: SPACING.lg },
  footerText: { fontSize: FONT_SIZES.sm },
  linkText: { fontSize: FONT_SIZES.sm, fontWeight: '600' },
});
