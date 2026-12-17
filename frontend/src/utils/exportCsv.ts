import type { Transaction } from '../types/payment';
import { getCardLabel } from './cardType';

const HEADERS = [
  'Transaction ID',
  'Status',
  'Amount',
  'Currency',
  'Cardholder',
  'Card',
  'Attempts',
  'Reason',
  'Created',
  'Updated',
];

/** Quotes every cell, and stops spreadsheet apps from running cells that start like formulas. */
const escapeCell = (value: string | number): string => {
  let text = String(value);
  if (/^[=+\-@]/.test(text)) text = `'${text}`;
  return `"${text.replace(/"/g, '""')}"`;
};

export const toCsv = (history: Transaction[]): string => {
  const rows = history.map((item) => [
    item.transactionId,
    item.status,
    (item.amountMinor / 100).toFixed(2),
    item.currency,
    item.cardholderName,
    `${getCardLabel(item.cardType)} •••• ${item.cardLast4}`,
    item.attempts,
    item.failureReason ?? '',
    item.createdAt,
    item.updatedAt,
  ]);
  return [HEADERS, ...rows].map((row) => row.map(escapeCell).join(',')).join('\r\n');
};

/** Saves text as a file through a temporary link. */
export const downloadFile = (filename: string, contents: string, type = 'text/csv'): void => {
  const url = URL.createObjectURL(new Blob([contents], { type: `${type};charset=utf-8` }));
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
};
