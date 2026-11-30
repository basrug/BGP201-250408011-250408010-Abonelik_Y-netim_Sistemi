import React, { useState, useEffect, useCallback } from 'react';
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { useTheme } from '../context/ThemeContext';
import { useSubscriptions } from '../context/SubscriptionContext';
import {
  SPACING,
  FONT_SIZES,
  BORDER_RADIUS,
  CURRENCY_OPTIONS,
  BILLING_CYCLE_OPTIONS,
  CATEGORY_OPTIONS,
} from '../constants/theme';
import { MainTabScreenProps } from '../navigation/types';
import { CustomInput } from '../components/CustomInput';
import { validateSubscriptionForm } from '../utils/validation';
import { Currency, BillingCycle, SubscriptionCategory } from '../types';

interface FormState {
  name: string;
  amount: string;
  paymentDay: string;
  notes: string;
}

interface FormErrors {
  name?: string;
  amount?: string;
  paymentDay?: string;
}

export const AddSubscriptionScreen: React.FC<MainTabScreenProps<'AddSubscription'>> = ({
  navigation,
  route,
}) => {
  const { theme } = useTheme();
  const { addSubscription, subscriptions, updateSubscription } = useSubscriptions();

  // Check edit mode via route params (passed from SubscriptionDetail)
  const editId = (route.params as { editId?: string } | undefined)?.editId ?? null;
  const editingSubscription = editId
    ? subscriptions.find((s) => s.id === editId) ?? null
    : null;
  const isEditMode = editingSubscription !== null;

  const [form, setForm] = useState<FormState>({
    name: '',
    amount: '',
    paymentDay: '',
    notes: '',
  });
  const [currency, setCurrency] = useState<Currency>('TRY');
  const [billingCycle, setBillingCycle] = useState<BillingCycle>('monthly');
  const [category, setCategory] = useState<SubscriptionCategory>('Eğlence');
  const [errors, setErrors] = useState<FormErrors>({});

  // Pre-fill form in edit mode
  useEffect(() => {
    if (editingSubscription) {
      setForm({
        name: editingSubscription.name,
        amount: editingSubscription.amount.toString(),
        paymentDay: editingSubscription.paymentDay.toString(),
        notes: editingSubscription.notes ?? '',
      });
      setCurrency(editingSubscription.currency);
      setBillingCycle(editingSubscription.billingCycle);
      setCategory(editingSubscription.category);
    }
  }, [editId]); // eslint-disable-line react-hooks/exhaustive-deps

  const updateField = useCallback(
    <K extends keyof FormState>(key: K, value: FormState[K]) => {
      setForm((prev) => ({ ...prev, [key]: value }));
      if (errors[key as keyof FormErrors]) {
        setErrors((prev) => ({ ...prev, [key]: undefined }));
      }
    },
    [errors]
  );

  const handleSubmit = (): void => {
    const validationErrors = validateSubscriptionForm({
      name: form.name,
      amount: form.amount,
      paymentDay: form.paymentDay,
    });

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    const normalizedAmount = parseFloat(form.amount.replace(',', '.'));
    const parsedDay = parseInt(form.paymentDay, 10);

    if (isEditMode && editId) {
      updateSubscription(editId, {
        name: form.name.trim(),
        amount: normalizedAmount,
        currency,
        billingCycle,
        paymentDay: parsedDay,
        category,
        notes: form.notes.trim() || undefined,
      });
      Alert.alert('Güncellendi', 'Abonelik başarıyla güncellendi.', [
        { text: 'Tamam', onPress: () => navigation.goBack() },
      ]);
    } else {
      addSubscription({
        name: form.name.trim(),
        amount: normalizedAmount,
        currency,
        billingCycle,
        paymentDay: parsedDay,
        category,
        isActive: true,
        notes: form.notes.trim() || undefined,
      });
      Alert.alert('Eklendi', 'Abonelik başarıyla eklendi!', [
        { text: 'Tamam', onPress: () => navigation.navigate('Subscriptions') },
      ]);
    }
  };

  return (
    <ScrollView
      style={[styles.screen, { backgroundColor: theme.colors.background }]}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
    >
      {/* ── Text Inputs ─────────────────────────────── */}
      <CustomInput
        label="Servis Adı"
        placeholder="örn: Netflix"
        value={form.name}
        onChangeText={(v) => updateField('name', v)}
        error={errors.name}
        autoCapitalize="words"
        returnKeyType="next"
      />

      <CustomInput
        label="Tutar"
        placeholder="0.00"
        value={form.amount}
        onChangeText={(v) => updateField('amount', v)}
        error={errors.amount}
        keyboardType="decimal-pad"
        returnKeyType="next"
      />

      <CustomInput
        label="Ödeme Günü (1–31)"
        placeholder="örn: 15"
        value={form.paymentDay}
        onChangeText={(v) => updateField('paymentDay', v)}
        error={errors.paymentDay}
        keyboardType="number-pad"
        returnKeyType="next"
      />

      <CustomInput
        label="Notlar (opsiyonel)"
        placeholder="İsteğe bağlı not ekleyin"
        value={form.notes}
        onChangeText={(v) => updateField('notes', v)}
        multiline
        inputStyle={styles.notesInput}
        returnKeyType="done"
      />

      {/* ── Currency Picker ─────────────────────────── */}
      <Text style={[styles.fieldLabel, { color: theme.colors.textSecondary }]}>
        Para Birimi
      </Text>
      <View style={styles.chipRow}>
        {CURRENCY_OPTIONS.map((c) => (
          <TouchableOpacity
            key={c}
            onPress={() => setCurrency(c as Currency)}
            activeOpacity={0.7}
            style={[
              styles.selectorChip,
              {
                backgroundColor:
                  currency === c ? theme.colors.primary : theme.colors.surface,
                borderColor:
                  currency === c ? theme.colors.primary : theme.colors.border,
              },
            ]}
          >
            <Text
              style={[
                styles.selectorChipText,
                {
                  color:
                    currency === c ? theme.colors.buttonText : theme.colors.text,
                },
              ]}
            >
              {c}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* ── Billing Cycle Picker ────────────────────── */}
      <Text style={[styles.fieldLabel, { color: theme.colors.textSecondary }]}>
        Fatura Dönemi
      </Text>
      <View style={styles.chipRow}>
        {BILLING_CYCLE_OPTIONS.map((opt) => (
          <TouchableOpacity
            key={opt.value}
            onPress={() => setBillingCycle(opt.value as BillingCycle)}
            activeOpacity={0.7}
            style={[
              styles.selectorChip,
              {
                backgroundColor:
                  billingCycle === opt.value
                    ? theme.colors.primary
                    : theme.colors.surface,
                borderColor:
                  billingCycle === opt.value
                    ? theme.colors.primary
                    : theme.colors.border,
              },
            ]}
          >
            <Text
              style={[
                styles.selectorChipText,
                {
                  color:
                    billingCycle === opt.value
                      ? theme.colors.buttonText
                      : theme.colors.text,
                },
              ]}
            >
              {opt.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* ── Category Picker ─────────────────────────── */}
      <Text style={[styles.fieldLabel, { color: theme.colors.textSecondary }]}>
        Kategori
      </Text>
      <View style={styles.categoryGrid}>
        {CATEGORY_OPTIONS.map((cat) => (
          <TouchableOpacity
            key={cat}
            onPress={() => setCategory(cat as SubscriptionCategory)}
            activeOpacity={0.7}
            style={[
              styles.categoryChip,
              {
                backgroundColor:
                  category === cat ? theme.colors.primary : theme.colors.surface,
                borderColor:
                  category === cat ? theme.colors.primary : theme.colors.border,
              },
            ]}
          >
            <Text
              style={[
                styles.selectorChipText,
                {
                  color:
                    category === cat ? theme.colors.buttonText : theme.colors.text,
                },
              ]}
            >
              {cat}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* ── Submit Button ───────────────────────────── */}
      <TouchableOpacity
        style={[styles.submitButton, { backgroundColor: theme.colors.primary }]}
        onPress={handleSubmit}
        activeOpacity={0.85}
      >
        <Text style={[styles.submitButtonText, { color: theme.colors.buttonText }]}>
          {isEditMode ? 'Değişiklikleri Kaydet' : 'Abonelik Ekle'}
        </Text>
      </TouchableOpacity>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  content: {
    padding: SPACING.md,
    paddingBottom: SPACING.xxl,
  },
  fieldLabel: {
    fontSize: FONT_SIZES.sm,
    fontWeight: '600',
    marginBottom: SPACING.sm,
    marginTop: SPACING.xs,
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.sm,
    marginBottom: SPACING.md,
  },
  categoryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.sm,
    marginBottom: SPACING.lg,
  },
  selectorChip: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: BORDER_RADIUS.full,
    borderWidth: 1,
  },
  categoryChip: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: BORDER_RADIUS.full,
    borderWidth: 1,
  },
  selectorChipText: {
    fontSize: FONT_SIZES.sm,
    fontWeight: '600',
  },
  notesInput: {
    height: 80,
    textAlignVertical: 'top',
    paddingTop: SPACING.sm,
  },
  submitButton: {
    borderRadius: BORDER_RADIUS.md,
    paddingVertical: SPACING.md + 2,
    alignItems: 'center',
    marginTop: SPACING.sm,
  },
  submitButtonText: {
    fontSize: FONT_SIZES.md,
    fontWeight: '700',
  },
});
