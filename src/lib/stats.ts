import type { OrderWithItems } from "./data";
import { ORDER_STATUSES, STATUS_LABEL } from "./format";

export function computeStats(orders: OrderWithItems[], days = 30) {
  const live = orders.filter((o) => o.status !== "cancelled");
  const revenue = live.reduce((s, o) => s + Number(o.total), 0);
  const pending = orders.filter((o) => ["new", "confirmed", "processing", "shipped"].includes(o.status)).length;
  const completed = orders.filter((o) => o.status === "delivered").length;
  const cancelled = orders.filter((o) => o.status === "cancelled").length;

  const today = new Date(); today.setHours(0, 0, 0, 0);
  const series = Array.from({ length: days }, (_, i) => {
    const d = new Date(today); d.setDate(d.getDate() - (days - 1 - i));
    return { key: d.toDateString(), label: d.toLocaleDateString("en-US", { month: "short", day: "numeric" }), revenue: 0, orders: 0 };
  });
  const byKey = new Map(series.map((s) => [s.key, s]));
  for (const o of live) {
    const k = new Date(o.created_at).toDateString();
    const slot = byKey.get(k);
    if (slot) { slot.revenue += Number(o.total); slot.orders += 1; }
  }

  const distribution = ORDER_STATUSES.map((s) => ({ status: s, name: STATUS_LABEL[s], value: orders.filter((o) => o.status === s).length })).filter((d) => d.value > 0);

  const productMap = new Map<string, { name: string; qty: number; revenue: number }>();
  for (const o of live) for (const i of o.order_items) {
    const p = productMap.get(i.product_name) ?? { name: i.product_name, qty: 0, revenue: 0 };
    p.qty += i.quantity; p.revenue += i.quantity * Number(i.unit_price);
    productMap.set(i.product_name, p);
  }
  const bestSellers = [...productMap.values()].sort((a, b) => b.qty - a.qty).slice(0, 5);

  const custCounts = new Map<string, number>();
  for (const o of live) { const k = o.customer_id ?? o.customer_name; custCounts.set(k, (custCounts.get(k) ?? 0) + 1); }
  const totalCustomers = custCounts.size;
  const returning = [...custCounts.values()].filter((c) => c > 1).length;
  const closed = completed + cancelled;

  return {
    revenue, total: orders.length, pending, completed, cancelled, series, distribution, bestSellers,
    avgOrder: live.length ? revenue / live.length : 0,
    completionRate: closed ? completed / closed : 0,
    retentionRate: totalCustomers ? returning / totalCustomers : 0,
    totalCustomers, returning,
    unpaid: orders.filter((o) => o.payment_status === "unpaid" && o.status !== "cancelled").length,
  };
}

/** Plain observations computed from the account's own data. */
export function insights(s: ReturnType<typeof computeStats>, lowStock: string[]) {
  const out: string[] = [];
  if (s.total === 0) return ["Add your first order to start seeing insights about your business."];
  const top = s.bestSellers[0];
  if (top) out.push(`${top.name} is your best seller with ${top.qty} units sold.`);
  if (s.pending > 0) out.push(`${s.pending} order${s.pending > 1 ? "s are" : " is"} still open — keep them moving toward delivery.`);
  if (s.unpaid > 0) out.push(`${s.unpaid} active order${s.unpaid > 1 ? "s are" : " is"} unpaid.`);
  if (lowStock.length) out.push(`Low stock: ${lowStock.slice(0, 3).join(", ")}${lowStock.length > 3 ? "…" : ""}.`);
  if (s.totalCustomers > 1) out.push(`${Math.round(s.retentionRate * 100)}% of your customers have ordered more than once.`);
  return out;
}
