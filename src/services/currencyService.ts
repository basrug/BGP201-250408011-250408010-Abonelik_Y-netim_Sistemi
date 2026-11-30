import AsyncStorage from '@react-native-async-storage/async-storage';
import { Currency, ExchangeRates } from '../types';

const RATES_STORAGE_KEY = '@abonelik_currency_rates';
const RATES_API_URL = 'https://open.er-api.com/v6/latest/TRY';

export const FALLBACK_RATES: ExchangeRates = {
  TRY: 1,
  USD: 0.028,
  EUR: 0.026,
  lastUpdated: 'Varsayılan Çevrimdışı Kurlar',
};

export const fetchExchangeRates = async (): Promise<ExchangeRates> => {
  try {
    const response = await fetch(RATES_API_URL, {
      method: 'GET',
      headers: { Accept: 'application/json' },
    });

    if (!response.ok) {
      throw new Error(`Döviz API hatası: ${response.status}`);
    }

    const data = await response.json();

    if (data && data.rates) {
      const fetchedRates: ExchangeRates = {
        TRY: 1,
        USD: typeof data.rates.USD === 'number' ? data.rates.USD : FALLBACK_RATES.USD,
        EUR: typeof data.rates.EUR === 'number' ? data.rates.EUR : FALLBACK_RATES.EUR,
        lastUpdated: data.time_last_update_utc || new Date().toLocaleDateString('tr-TR'),
      };

      await AsyncStorage.setItem(RATES_STORAGE_KEY, JSON.stringify(fetchedRates));
      return fetchedRates;
    }

    return await getCachedOrFallbackRates();
  } catch {
    return await getCachedOrFallbackRates();
  }
};

export const getCachedOrFallbackRates = async (): Promise<ExchangeRates> => {
  try {
    const cached = await AsyncStorage.getItem(RATES_STORAGE_KEY);
    if (cached) {
      const parsed: ExchangeRates = JSON.parse(cached);
      return parsed;
    }
  } catch {
    // Önbellek okuma hatasında fallback'e geç
  }
  return FALLBACK_RATES;
};

export const convertCurrency = (
  amount: number,
  from: Currency,
  to: Currency,
  rates: ExchangeRates
): number => {
  if (from === to) {
    return amount;
  }

  // Base TRY hesabı: 1 TRY = rates[c] birim 'c' para birimi
  // amount 'from' birimindeyse TRY karşılığı = amount / rates[from]
  const amountInTry = from === 'TRY' ? amount : amount / (rates[from] || 1);

  // TRY'den 'to' birimine çeviri = amountInTry * rates[to]
  const converted = to === 'TRY' ? amountInTry : amountInTry * (rates[to] || 1);

  return Math.round(converted * 100) / 100;
};

export const formatCurrency = (amount: number, currency: Currency): string => {
  const formattedNumber = amount.toLocaleString('tr-TR', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

  switch (currency) {
    case 'TRY':
      return `${formattedNumber} ₺`;
    case 'USD':
      return `$${formattedNumber}`;
    case 'EUR':
      return `€${formattedNumber}`;
    default:
      return `${formattedNumber} ${currency}`;
  }
};
