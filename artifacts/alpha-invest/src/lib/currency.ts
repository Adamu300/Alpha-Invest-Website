const formatter = new Intl.NumberFormat('en-NG', {
  style: 'currency',
  currency: 'NGN',
  maximumFractionDigits: 2,
  minimumFractionDigits: 2,
});

/** Formats a Naira amount as e.g. "₦10,000.00". */
export function formatNaira(amount: number): string {
  return formatter.format(Number.isFinite(amount) ? amount : 0);
}
