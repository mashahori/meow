import { getMonthBounds, getMonthWeeks, shiftMonth } from './calendar';

test('shifts months across a year boundary', () => {
  expect(shiftMonth('2026-12', 1)).toBe('2027-01');
  expect(shiftMonth('2026-01', -1)).toBe('2025-12');
});

test('returns the first and last day of a leap February', () => {
  expect(getMonthBounds(new Date(2028, 1, 10))).toEqual({
    startDate: '2028-02-01',
    endDate: '2028-02-29',
  });
});

test('starts weeks on Monday and pads days outside the month', () => {
  // 1 February 2026 is a Sunday.
  const weeks = getMonthWeeks('2026-02');

  expect(weeks[0]).toEqual([null, null, null, null, null, null, '2026-02-01']);
  expect(weeks[1][0]).toBe('2026-02-02');
  expect(weeks.every((week) => week.length === 7)).toBe(true);
  expect(weeks.flat().filter(Boolean)).toHaveLength(28);
});
