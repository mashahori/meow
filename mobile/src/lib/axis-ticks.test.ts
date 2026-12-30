import { getAxisTicks } from './axis-ticks';

test.each([
  [0, [0, 1]],
  [3, [0, 1, 2, 3]],
  [900, [0, 500, 1000]],
  [12500, [0, 5000, 10000, 15000]],
])('covers a maximum of %d with round steps', (maximum, expected) => {
  expect(getAxisTicks(maximum)).toEqual(expected);
});
