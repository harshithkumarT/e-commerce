export function formatPrice(value, currency = 'USD') {
  const amount = Number(value ?? 0);
  return new Intl.NumberFormat(undefined, { style: 'currency', currency }).format(amount);
}
