// Accepts 07XXXXXXXX, 01XXXXXXXX, +254XXXXXXXXX and 254XXXXXXXXX (spaces and dashes allowed).
// Returns the normalised 254 form, or null when the input is not a valid Kenyan mobile number.
export function normalizePhone(input: string): string | null {
  const compact = input.replace(/[\s-]/g, '');
  const match = /^(?:\+?254|0)([17]\d{8})$/.exec(compact);
  return match ? `254${match[1]}` : null;
}
