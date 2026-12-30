import type { Language } from '../contexts/language-context';

// Months are handled as "YYYY-MM" and dates as "YYYY-MM-DD", the formats the API accepts.
// Both sort chronologically as strings.

const monthNames: Record<Language, string[]> = {
  ru: [
    'Январь',
    'Февраль',
    'Март',
    'Апрель',
    'Май',
    'Июнь',
    'Июль',
    'Август',
    'Сентябрь',
    'Октябрь',
    'Ноябрь',
    'Декабрь',
  ],
  en: [
    'January',
    'February',
    'March',
    'April',
    'May',
    'June',
    'July',
    'August',
    'September',
    'October',
    'November',
    'December',
  ],
};

export const weekdayNames: Record<Language, string[]> = {
  ru: ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'],
  en: ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'],
};

function pad(value: number): string {
  return String(value).padStart(2, '0');
}

export function toIsoDate(date: Date): string {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function getCurrentMonth(now: Date = new Date()): string {
  return toIsoDate(now).slice(0, 7);
}

export function getMonthBounds(now: Date = new Date()): { startDate: string; endDate: string } {
  return {
    startDate: toIsoDate(new Date(now.getFullYear(), now.getMonth(), 1)),
    endDate: toIsoDate(new Date(now.getFullYear(), now.getMonth() + 1, 0)),
  };
}

export function shiftMonth(month: string, delta: number): string {
  const [year, monthNumber] = month.split('-').map(Number);
  const index = year * 12 + (monthNumber - 1) + delta;
  return `${Math.floor(index / 12)}-${pad((index % 12) + 1)}`;
}

export function formatMonthLabel(month: string, language: Language): string {
  const [year, monthNumber] = month.split('-').map(Number);
  return `${monthNames[language][monthNumber - 1]} ${year}`;
}

// Weeks start on Monday; null cells pad the days outside the month.
export function getMonthWeeks(month: string): (string | null)[][] {
  const [year, monthNumber] = month.split('-').map(Number);
  const leadingDays = (new Date(year, monthNumber - 1, 1).getDay() + 6) % 7;
  const dayCount = new Date(year, monthNumber, 0).getDate();
  const cells: (string | null)[] = [
    ...Array<null>(leadingDays).fill(null),
    ...Array.from({ length: dayCount }, (_, index) => `${month}-${pad(index + 1)}`),
  ];
  while (cells.length % 7 !== 0) cells.push(null);

  return Array.from({ length: cells.length / 7 }, (_, week) => cells.slice(week * 7, week * 7 + 7));
}
