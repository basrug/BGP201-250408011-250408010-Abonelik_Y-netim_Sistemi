import AsyncStorage from '@react-native-async-storage/async-storage';
import { Currency, ExchangeRates } from '../types';

const RATES_STORAGE_KEY = '@abonelik_currency_rates';
const RATES_API_URL = 'https://open.er-api.com/v6/latest/TRY';
const API_TIMEOUT_MS = 8000;
export const RATE_CACHE_TTL_MS = 6 * 60 * 60 * 1000; // 6 saat geçerlilik süresi

export const FALLBACK_RATES: ExchangeRates = {
  TRY: 1,
  USD: 0.028,
  EUR: 0.026,
  lastUpdated: 'Varsayılan Çevrimdışı Kurlar',
  source: 'fallback',
};

interface ExchangeRateApiResponse {
  rates?: {
    USD?: number;
    EUR?: number;
  };
  time_last_update_utc?: string;
}

const formatTimestampTurkish = (timestamp: number): string => {
  return new Date(timestamp).toLocaleString('tr-TR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

const isCacheFresh = (cached: ExchangeRates): boolean => {
  if (typeof cached.fetchedAt !== 'number') {
    return false;
  }
  return Date.now() - cached.fetchedAt < RATE_CACHE_TTL_MS;
};

export const getCachedRates = async (): Promise<ExchangeRates | null> => {
  try {
    const raw = await AsyncStorage.getItem(RATES_STORAGE_KEY);
    if (!raw) {
      return null;
    }
    const parsed = JSON.parse(raw) as ExchangeRates;
    if (typeof parsed.USD === 'number' && typeof parsed.EUR === 'number') {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
};

export const getCachedOrFallbackRates = async (): Promise<ExchangeRates> => {
  const cached = await getCachedRates();
  if (cached) {
    return {
      ...cached,
      source: 'cache',
    };
  }
  return FALLBACK_RATES;
};

export const fetchExchangeRates = async (forceRefresh = false): Promise<ExchangeRates> => {
  if (!forceRefresh) {
    const cached = await getCachedRates();
    if (cached && isCacheFresh(cached)) {
      return {
        ...cached,
        source: 'cache',
      };
    }
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), API_TIMEOUT_MS);

  try {
    const response = await fetch(RATES_API_URL, {
      method: 'GET',
      headers: { Accept: 'application/json' },
      signal: controller.signal,
    });

    if (!response.ok) {
      throw new Error(`Döviz API hatası: ${response.status}`);
    }

    const data = (await response.json()) as ExchangeRateApiResponse;

    if (data && data.rates) {
      const now = Date.now();
      const fetchedRates: ExchangeRates = {
        TRY: 1,
        USD: typeof data.rates.USD === 'number' ? data.rates.USD : FALLBACK_RATES.USD,
        EUR: typeof data.rates.EUR === 'number' ? data.rates.EUR : FALLBACK_RATES.EUR,
        lastUpdated: formatTimestampTurkish(now),
        fetchedAt: now,
        source: 'api',
      };

      await AsyncStorage.setItem(RATES_STORAGE_KEY, JSON.stringify(fetchedRates));
      return fetchedRates;
    }

    return await getCachedOrFallbackRates();
  } catch {
    return await getCachedOrFallbackRates();
  } finally {
    clearTimeout(timeoutId);
  }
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

  const amountInTry = from === 'TRY' ? amount : amount / (rates[from] || 1);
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
