export const MAX_SUBSCRIPTION_NAME_LENGTH = 50;
export const MAX_SUBSCRIPTION_NOTES_LENGTH = 200;
export const MAX_SUBSCRIPTION_AMOUNT = 1_000_000;

export interface SubscriptionFormValues {
  name: string;
  amount: string;
  paymentDay: string;
  notes?: string;
  currency?: string;
  billingCycle?: string;
  category?: string;
}

/**
 * Validates subscription create/edit form inputs with Turkish feedback messages.
 *
 * @param values Current form field values
 * @returns Field-keyed validation error map
 */
export const validateSubscriptionForm = (
  values: SubscriptionFormValues
): Record<string, string> => {
  const errors: Record<string, string> = {};

  // 1. Service Name Validation
  const trimmedName = values.name ? values.name.trim() : '';
  if (!trimmedName) {
    errors.name = 'Servis adı boş bırakılamaz.';
  } else if (trimmedName.length < 2) {
    errors.name = 'Servis adı en az 2 karakter olmalıdır.';
  } else if (trimmedName.length > MAX_SUBSCRIPTION_NAME_LENGTH) {
    errors.name = `Servis adı en fazla ${MAX_SUBSCRIPTION_NAME_LENGTH} karakter olabilir.`;
  }

  // 2. Amount Validation
  const trimmedAmount = values.amount ? values.amount.trim() : '';
  if (!trimmedAmount) {
    errors.amount = 'Fiyat alanı boş bırakılamaz.';
  } else {
    const normalizedAmount = trimmedAmount.replace(',', '.');
    const parsedAmount = Number(normalizedAmount);

    if (Number.isNaN(parsedAmount) || !Number.isFinite(parsedAmount)) {
      errors.amount = 'Geçerli bir fiyat formatı giriniz (örn: 149,90).';
    } else if (parsedAmount <= 0) {
      errors.amount = 'Fiyat 0 veya negatif olamaz; pozitif bir tutar giriniz.';
    } else if (!/^\d+([.,]\d{1,2})?$/.test(trimmedAmount)) {
      errors.amount = 'Fiyat en fazla 2 ondalık basamaklı geçerli bir sayı olmalıdır.';
    } else if (parsedAmount > MAX_SUBSCRIPTION_AMOUNT) {
      errors.amount = 'Girilen tutar çok yüksek (en fazla 1.000.000).';
    }
  }

  // 3. Payment Day Validation (1-31 integer)
  const trimmedDay = values.paymentDay ? values.paymentDay.trim() : '';
  if (!trimmedDay) {
    errors.paymentDay = 'Ödeme günü boş bırakılamaz.';
  } else if (!/^\d+$/.test(trimmedDay)) {
    errors.paymentDay = 'Geçersiz tarih formatı. Sadece 1–31 arası tam sayı giriniz.';
  } else {
    const parsedDay = Number(trimmedDay);
    if (!Number.isInteger(parsedDay) || parsedDay < 1 || parsedDay > 31) {
      errors.paymentDay = 'Ödeme günü 1 ile 31 arasında olmalıdır.';
    }
  }

  // 4. Notes Validation (optional, max length)
  const trimmedNotes = values.notes ? values.notes.trim() : '';
  if (trimmedNotes.length > MAX_SUBSCRIPTION_NOTES_LENGTH) {
    errors.notes = `Not metni çok uzun (en fazla ${MAX_SUBSCRIPTION_NOTES_LENGTH} karakter).`;
  }

  return errors;
};
