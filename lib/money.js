// Money helpers with no floating-point maths on user input. Amounts are handled as integer cents.
// Pure functions (no server-only imports) so they can be unit-tested.

const AMOUNT = /^(-)?(\d{1,12})(?:\.(\d{1,2}))?$/;

/**
 * Parse a typed amount ("19.99", "1,250", "-50") into integer cents, or null if it isn't a valid
 * amount with at most two decimals. Commas and spaces are allowed as thousands separators.
 */
export function parseCents(raw, { allowNegative = false } = {}) {
  const s = String(raw ?? "").trim().replace(/[,\s]/g, "");
  const m = AMOUNT.exec(s);
  if (!m || (m[1] && !allowNegative)) return null;
  const cents = Number(m[2]) * 100 + Number((m[3] || "").padEnd(2, "0"));
  if (!Number.isSafeInteger(cents)) return null;
  return m[1] ? -cents : cents;
}

export const fromCents = (cents) => Number(cents || 0) / 100;

// For amounts that already come from a trusted number (e.g. Grade's calculated payout total).
export const toCents = (amount) => Math.round(Number(amount) * 100);
