import { formatMoney, formatPercent } from './number-format';

const plain = (text: string) => text.replace(/\u00a0/g, ' ');

test.each([
  ['1234567', 'RUB', 'ru', '1 234 567 \u20bd'],
  ['999', 'KZT', 'ru', '999 \u20b8'],
  ['1234.56', 'USD', 'en', '$1 235'],
  ['12000', 'RUB', 'en', 'RUB 12 000'],
  [-1500, 'EUR', 'en', '-\u20ac1 500'],
  [-1500, 'EUR', 'ru', '-1 500 \u20ac'],
] as const)('formats %s %s for %s', (amount, currency, language, expected) => {
  expect(plain(formatMoney(amount, currency, language))).toBe(expected);
});

test('uses a decimal comma for Russian percentages', () => {
  expect(formatPercent(33.33, 'ru')).toBe('33,3%');
  expect(formatPercent(33.33, 'en')).toBe('33.3%');
});
