import { Share } from 'react-native';
import { Currency, ExportFormat, Subscription } from '../types';
import { formatCurrency } from './currencyService';

const escapeCsvField = (value: string | number | boolean): string => {
  const stringValue = String(value);
  if (
    stringValue.includes(',') ||
    stringValue.includes('"') ||
    stringValue.includes('\n')
  ) {
    return `"${stringValue.replace(/"/g, '""')}"`;
  }
  return stringValue;
};

export const buildReadableSummary = (
  subscriptions: Subscription[],
  selectedCurrency: Currency,
  totalMonthlyExpense: number
): string => {
  const exportDate = new Date().toLocaleDateString('tr-TR');
  const activeSubs = subscriptions.filter((sub) => sub.isActive);
  const passiveSubs = subscriptions.filter((sub) => !sub.isActive);

  const lines: string[] = [
    `Abonelik Özeti (${exportDate})`,
    `Toplam Kayıt: ${subscriptions.length} (Aktif: ${activeSubs.length}, Pasif: ${passiveSubs.length})`,
    `Tahmini Aylık Toplam: ${formatCurrency(totalMonthlyExpense, selectedCurrency)}`,
    '',
    '--- Abonelik Listesi ---',
  ];

  subscriptions.forEach((sub, index) => {
    const cycleLabel = sub.billingCycle === 'monthly' ? 'Aylık' : 'Yıllık';
    const statusLabel = sub.isActive ? 'Aktif' : 'Pasif';
    lines.push(
      `${index + 1}. ${sub.name} | ${sub.amount.toFixed(2)} ${sub.currency} (${cycleLabel}) | Ödeme Günü: ${sub.paymentDay} | ${sub.category} | [${statusLabel}]`
    );
  });

  return lines.join('\n');
};

export const buildCsvExport = (subscriptions: Subscription[]): string => {
  const headers = [
    'ID',
    'Abonelik Adı',
    'Tutar',
    'Para Birimi',
    'Periyot',
    'Ödeme Günü',
    'Kategori',
    'Durum',
    'Notlar',
  ];

  const rows = subscriptions.map((sub) => [
    escapeCsvField(sub.id),
    escapeCsvField(sub.name),
    escapeCsvField(sub.amount.toFixed(2)),
    escapeCsvField(sub.currency),
    escapeCsvField(sub.billingCycle === 'monthly' ? 'Aylık' : 'Yıllık'),
    escapeCsvField(sub.paymentDay),
    escapeCsvField(sub.category),
    escapeCsvField(sub.isActive ? 'Aktif' : 'Pasif'),
    escapeCsvField(sub.notes || ''),
  ]);

  return [headers.join(','), ...rows.map((row) => row.join(','))].join('\n');
};

export const buildJsonExport = (subscriptions: Subscription[]): string => {
  return JSON.stringify(
    {
      exportedAt: new Date().toISOString(),
      totalCount: subscriptions.length,
      subscriptions,
    },
    null,
    2
  );
};

export const generateExportContent = (
  subscriptions: Subscription[],
  format: ExportFormat,
  selectedCurrency: Currency,
  totalMonthlyExpense: number
): string => {
  switch (format) {
    case 'csv':
      return buildCsvExport(subscriptions);
    case 'json':
      return buildJsonExport(subscriptions);
    case 'summary':
    default:
      return buildReadableSummary(subscriptions, selectedCurrency, totalMonthlyExpense);
  }
};

export const exportSubscriptions = async (
  subscriptions: Subscription[],
  format: ExportFormat,
  selectedCurrency: Currency,
  totalMonthlyExpense: number
): Promise<boolean> => {
  if (subscriptions.length === 0) {
    throw new Error('Dışa aktarılacak abonelik bulunmuyor.');
  }

  const content = generateExportContent(
    subscriptions,
    format,
    selectedCurrency,
    totalMonthlyExpense
  );

  const formatTitles: Record<ExportFormat, string> = {
    summary: 'Abonelik Özeti',
    csv: 'Abonelik Listesi (CSV)',
    json: 'Abonelik Listesi (JSON)',
  };

  const result = await Share.share({
    title: formatTitles[format],
    message: content,
  });

  return result.action === Share.sharedAction;
};
