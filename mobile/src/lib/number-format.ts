import type { Language } from '../contexts/language-context';
import type { Budget } from './budget-api';

// Hermes does not implement Intl.NumberFormat.formatToParts on every platform, and the app only
// shows whole amounts in four currencies, so formatting is done by hand to match the web client.
const NBSP = '\u00a0';

type Currency = Budget['currency'];

const russianSymbols: Record<Currency, string> = { RUB: '₽', USD: '$', EUR: '€', KZT: '₸' };
const englishPrefixes: Record<Currency, string> = {
  RUB: `RUB${NBSP}`,
  USD: '$',
  EUR: '€',
  KZT: `KZT${NBSP}`,
};

function groupDigits(value: number): string {
  return String(value).replace(/\B(?=(\d{3})+$)/g, NBSP);
}

export function formatNumber(value: string | number): string {
  const amount = Number(value);
  const rounded = Math.round(Math.abs(amount));
  return `${amount < 0 && rounded > 0 ? '-' : ''}${groupDigits(rounded)}`;
}

export function formatMoney(value: string | number, currency: Currency, language: Language) {
  const formatted = formatNumber(value);
  if (language === 'ru') return `${formatted}${NBSP}${russianSymbols[currency]}`;

  const isNegative = formatted.startsWith('-');
  const digits = isNegative ? formatted.slice(1) : formatted;
  return `${isNegative ? '-' : ''}${englishPrefixes[currency]}${digits}`;
}

export function formatPercent(value: number, language: Language): string {
  const rounded = String(Math.round(value * 10) / 10);
  return `${language === 'ru' ? rounded.replace('.', ',') : rounded}%`;
}
