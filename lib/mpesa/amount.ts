// Whole shillings only, within configurable bounds. Returns the amount, or null when invalid.
export function parseAmount(input: string, min: number, max: number): number | null {
  if (!/^\d{1,9}$/.test(input.trim())) return null;
  const value = Number(input.trim());
  if (!Number.isSafeInteger(value) || value < min || value > max) return null;
  return value;
}
