// Preserve currency boundaries in both server and client approval summaries.
export function currencyTotals(items) {
  const totals = new Map();
  for (const item of items) {
    const cents = Math.round(Number(item.amount) * 100);
    const currency = String(item.currency || "").toUpperCase();
    if (!/^[A-Z]{3}$/.test(currency) || !Number.isSafeInteger(cents)) throw new Error("Invalid approval amount or currency");
    const total = (totals.get(currency) || 0) + cents;
    if (!Number.isSafeInteger(total)) throw new Error("Approval total exceeds safe cents");
    totals.set(currency, total);
  }
  return [...totals].sort(([a], [b]) => a.localeCompare(b)).map(([currency, cents]) => ({ currency, amount: cents / 100 }));
}

export function formatCurrencyTotals(items) {
  return currencyTotals(items).map(({ currency, amount }) => new Intl.NumberFormat("en-GB", {
    style: "currency", currency, currencyDisplay: "code", minimumFractionDigits: 2,
  }).format(amount)).join(" + ");
}
