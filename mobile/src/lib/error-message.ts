export function getErrorMessage(
  error: unknown,
  t: (text: string) => string,
  fallback = 'Unable to complete the request.',
): string {
  return t(error instanceof Error ? error.message : fallback);
}
