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
import { validateSubscriptionForm } from '../utils/validation';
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
}

const CURRENCY_ITEMS: OptionItem<Currency>[] = CURRENCY_OPTIONS.map((c) => ({
  label: c,
  value: c,
}));

const CYCLE_ITEMS: OptionItem<BillingCycle>[] = BILLING_CYCLE_OPTIONS.map((o) => ({
  label: o.label,
  value: o.value,
}));

const CATEGORY_ITEMS: OptionItem<SubscriptionCategory>[] = CATEGORY_OPTIONS.map(
  (c) => ({ label: c, value: c })
);

export const AddSubscriptionScreen: React.FC<
  MainTabScreenProps<'AddSubscription'>
> = ({ navigation, route }) => {
  const { theme } = useTheme();
  const { addSubscription, subscriptions, updateSubscription } = useSubscriptions();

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

  const handleSelectTemplate = useCallback((template: ServiceTemplate): void => {
    setForm((prev) => ({ ...prev, name: template.name }));
    setCategory(template.category);
    setErrors((prev) => ({ ...prev, name: undefined }));
  }, []);

  const resetForm = (): void => {
    setForm({ name: '', amount: '', paymentDay: '', notes: '' });
    setCurrency('TRY');
    setBillingCycle('monthly');
    setCategory('Eğlence');
    setErrors({});
  };

  const handleSubmit = (): void => {
    Keyboard.dismiss();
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
      notes: form.notes.trim() || undefined,
    });
    Alert.alert('Eklendi', 'Abonelik başarıyla eklendi!', [
      {
        text: 'Tamam',
        onPress: () => {
          resetForm();
          navigation.navigate('Subscriptions');
        },
      },
    ]);
  };

  return (
    <KeyboardAvoidingView
      style={[styles.screen, { backgroundColor: theme.background }]}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {!isEditMode && (
          <ServiceTemplateChips
            selectedName={form.name}
            onSelectTemplate={handleSelectTemplate}
          />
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
          label="Notlar (opsiyonel)"
          placeholder="İsteğe bağlı not ekleyin"
          value={form.notes}
          onChangeText={(v) => updateField('notes', v)}
          multiline
          inputStyle={styles.notesInput}
          returnKeyType="done"
          onSubmitEditing={() => Keyboard.dismiss()}
        />

        <OptionChipGroup
          label="Para Birimi"
          options={CURRENCY_ITEMS}
          selectedValue={currency}
          onSelect={setCurrency}
        />

        <OptionChipGroup
          label="Fatura Dönemi"
          options={CYCLE_ITEMS}
          selectedValue={billingCycle}
          onSelect={setBillingCycle}
        />

        <OptionChipGroup
          label="Kategori"
          options={CATEGORY_ITEMS}
          selectedValue={category}
          onSelect={setCategory}
        />

        <TouchableOpacity
          style={[styles.submitButton, { backgroundColor: theme.primary }]}
          onPress={handleSubmit}
          activeOpacity={0.85}
        >
          <Text style={[styles.submitButtonText, { color: theme.buttonText }]}>
            {isEditMode ? 'Değişiklikleri Kaydet' : 'Abonelik Ekle'}
          </Text>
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
    borderRadius: BORDER_RADIUS.md,
    paddingVertical: SPACING.md + 2,
    alignItems: 'center',
    marginTop: SPACING.sm,
  },
  submitButtonText: { fontSize: FONT_SIZES.md, fontWeight: '700' },
});
