import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  StyleSheet,
  Text,
  ScrollView,
  TouchableOpacity,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Keyboard,
  ActivityIndicator,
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
import { CustomInput, CustomInputRef } from '../components/CustomInput';
import { ServiceTemplateChips } from '../components/ServiceTemplateChips';
import { OptionChipGroup, OptionItem } from '../components/OptionChipGroup';
import {
  validateSubscriptionForm,
  MAX_SUBSCRIPTION_NOTES_LENGTH,
} from '../utils/validation';
import { ServiceTemplate } from '../utils/subscriptionHelpers';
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
  notes?: string;
}

const CURRENCY_ITEMS: OptionItem<Currency>[] = CURRENCY_OPTIONS.map((c) => ({ label: c, value: c }));
const CYCLE_ITEMS: OptionItem<BillingCycle>[] = BILLING_CYCLE_OPTIONS.map((o) => ({ label: o.label, value: o.value }));
const CATEGORY_ITEMS: OptionItem<SubscriptionCategory>[] = CATEGORY_OPTIONS.map((c) => ({ label: c, value: c }));

export const AddSubscriptionScreen: React.FC<MainTabScreenProps<'AddSubscription'>> = ({
  navigation,
  route,
}) => {
  const { theme } = useTheme();
  const { addSubscription, subscriptions, updateSubscription } = useSubscriptions();

  const editId = (route.params as { editId?: string } | undefined)?.editId ?? null;
  const editingSubscription = editId ? subscriptions.find((s) => s.id === editId) ?? null : null;
  const isEditMode = editingSubscription !== null;

  const [form, setForm] = useState<FormState>({ name: '', amount: '', paymentDay: '', notes: '' });
  const [currency, setCurrency] = useState<Currency>('TRY');
  const [billingCycle, setBillingCycle] = useState<BillingCycle>('monthly');
  const [category, setCategory] = useState<SubscriptionCategory>('Eğlence');
  const [errors, setErrors] = useState<FormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  const isSubmittingRef = useRef<boolean>(false);
  const amountRef = useRef<CustomInputRef>(null);
  const paymentDayRef = useRef<CustomInputRef>(null);
  const notesRef = useRef<CustomInputRef>(null);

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
      setErrors({});
    }
  }, [editId]); // eslint-disable-line react-hooks/exhaustive-deps

  const updateField = useCallback(<K extends keyof FormState>(key: K, value: FormState[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => (prev[key as keyof FormErrors] ? { ...prev, [key]: undefined } : prev));
  }, []);

  const handleSelectTemplate = useCallback((template: ServiceTemplate): void => {
    setForm((prev) => ({ ...prev, name: template.name }));
    setCategory(template.category);
    setErrors((prev) => (prev.name ? { ...prev, name: undefined } : prev));
  }, []);

  const resetForm = (): void => {
    setForm({ name: '', amount: '', paymentDay: '', notes: '' });
    setCurrency('TRY');
    setBillingCycle('monthly');
    setCategory('Eğlence');
    setErrors({});
  };

  const unlockSubmit = (): void => {
    isSubmittingRef.current = false;
    setIsSubmitting(false);
  };

  const handleSubmit = (): void => {
    if (isSubmittingRef.current || isSubmitting) return;
    Keyboard.dismiss();

    const validationErrors = validateSubscriptionForm({
      name: form.name,
      amount: form.amount,
      paymentDay: form.paymentDay,
      notes: form.notes,
    });

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    isSubmittingRef.current = true;
    setIsSubmitting(true);

    const normalizedAmount = parseFloat(form.amount.trim().replace(',', '.'));
    const parsedDay = parseInt(form.paymentDay.trim(), 10);
    const trimmedNotes = form.notes.trim() || undefined;

    if (isEditMode && editId) {
      updateSubscription(editId, {
        name: form.name.trim(),
        amount: normalizedAmount,
        currency,
        billingCycle,
        paymentDay: parsedDay,
        category,
        notes: trimmedNotes,
      });
      Alert.alert(
        'Güncellendi',
        `"${form.name.trim()}" aboneliği başarıyla güncellendi.`,
        [{ text: 'Tamam', onPress: () => { unlockSubmit(); navigation.goBack(); } }],
        { cancelable: true, onDismiss: unlockSubmit }
      );
      return;
    }

    addSubscription({
      name: form.name.trim(),
      amount: normalizedAmount,
      currency,
      billingCycle,
      paymentDay: parsedDay,
      category,
      isActive: true,
      notes: trimmedNotes,
    });
    Alert.alert(
      'Eklendi',
      `"${form.name.trim()}" aboneliği başarıyla kaydedildi!`,
      [{ text: 'Tamam', onPress: () => { unlockSubmit(); resetForm(); navigation.navigate('Subscriptions'); } }],
      { cancelable: true, onDismiss: unlockSubmit }
    );
  };

  return (
    <KeyboardAvoidingView
      style={[styles.screen, { backgroundColor: theme.background }]}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 88 : 0}
    >
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {!isEditMode && (
          <ServiceTemplateChips selectedName={form.name} onSelectTemplate={handleSelectTemplate} />
        )}

        <CustomInput
          label="Servis Adı"
          placeholder="örn: Netflix"
          value={form.name}
          onChangeText={(v) => updateField('name', v)}
          error={errors.name}
          autoCapitalize="words"
          returnKeyType="next"
          blurOnSubmit={false}
          onSubmitEditing={() => amountRef.current?.focus()}
        />

        <CustomInput
          ref={amountRef}
          label="Tutar"
          placeholder="0.00"
          value={form.amount}
          onChangeText={(v) => updateField('amount', v)}
          error={errors.amount}
          keyboardType="decimal-pad"
          returnKeyType="next"
          blurOnSubmit={false}
          onSubmitEditing={() => paymentDayRef.current?.focus()}
        />

        <CustomInput
          ref={paymentDayRef}
          label="Ödeme Günü (1–31)"
          placeholder="örn: 15"
          value={form.paymentDay}
          onChangeText={(v) => updateField('paymentDay', v)}
          error={errors.paymentDay}
          keyboardType="number-pad"
          returnKeyType="next"
          blurOnSubmit={false}
          onSubmitEditing={() => notesRef.current?.focus()}
        />

        <CustomInput
          ref={notesRef}
          label={`Notlar (opsiyonel • ${form.notes.length}/${MAX_SUBSCRIPTION_NOTES_LENGTH})`}
          placeholder="İsteğe bağlı not ekleyin"
          value={form.notes}
          onChangeText={(v) => updateField('notes', v)}
          error={errors.notes}
          multiline
          inputStyle={styles.notesInput}
          returnKeyType="done"
          onSubmitEditing={() => Keyboard.dismiss()}
        />

        <OptionChipGroup label="Para Birimi" options={CURRENCY_ITEMS} selectedValue={currency} onSelect={setCurrency} />
        <OptionChipGroup label="Fatura Dönemi" options={CYCLE_ITEMS} selectedValue={billingCycle} onSelect={setBillingCycle} />
        <OptionChipGroup label="Kategori" options={CATEGORY_ITEMS} selectedValue={category} onSelect={setCategory} />

        <TouchableOpacity
          style={[styles.submitButton, { backgroundColor: theme.primary, opacity: isSubmitting ? 0.65 : 1 }]}
          onPress={handleSubmit}
          disabled={isSubmitting}
          activeOpacity={0.85}
          accessibilityRole="button"
          accessibilityLabel={isEditMode ? 'Değişiklikleri kaydet' : 'Abonelik ekle'}
          accessibilityState={{ disabled: isSubmitting, busy: isSubmitting }}
        >
          {isSubmitting ? (
            <ActivityIndicator size="small" color={theme.buttonText} />
          ) : (
            <Text style={[styles.submitButtonText, { color: theme.buttonText }]}>
              {isEditMode ? 'Değişiklikleri Kaydet' : 'Abonelik Ekle'}
            </Text>
          )}
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { padding: SPACING.md, paddingBottom: SPACING.xxl },
  notesInput: { height: 80, textAlignVertical: 'top', paddingTop: SPACING.sm },
  submitButton: {
    minHeight: 48,
    borderRadius: BORDER_RADIUS.md,
    paddingVertical: SPACING.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: SPACING.sm,
  },
  submitButtonText: { fontSize: FONT_SIZES.md, fontWeight: '700' },
});
