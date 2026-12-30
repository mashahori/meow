// Splits the axis into about four steps of a round size (1, 2 or 5 times a power of ten).
export function getAxisTicks(maximum: number): number[] {
  if (maximum <= 0) return [0, 1];

  const roughStep = maximum / 4;
  const magnitude = 10 ** Math.floor(Math.log10(roughStep));
  const multiplier = [1, 2, 5, 10].find((value) => value * magnitude >= roughStep) ?? 10;
  // Amounts are whole numbers, so a smaller step would only repeat the same label.
  const step = Math.max(multiplier * magnitude, 1);

  return Array.from({ length: Math.ceil(maximum / step) + 1 }, (_, index) => index * step);
}
