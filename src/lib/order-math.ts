export interface LineItem {
  quantity: number;
  unit_price: number;
}

/** Subtotal is the sum of quantity × unit price; total adds the delivery fee. Negative inputs count as zero. */
export function computeTotals(items: LineItem[], deliveryFee: number) {
  const subtotal = items.reduce((sum, i) => sum + Math.max(0, i.quantity) * Math.max(0, i.unit_price), 0);
  const fee = Math.max(0, deliveryFee);
  const round = (n: number) => Math.round(n * 100) / 100;
  return { subtotal: round(subtotal), delivery_fee: round(fee), total: round(subtotal + fee) };
}
