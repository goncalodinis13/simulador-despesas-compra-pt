export const eur = new Intl.NumberFormat("pt-PT", {
  style: "currency",
  currency: "EUR",
  maximumFractionDigits: 2
});

export function round2(n: number) {
  return Math.round((n + Number.EPSILON) * 100) / 100;
}
