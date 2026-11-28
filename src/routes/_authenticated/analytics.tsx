import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { ErrorBox, LoadingBlock, PageHeader, Panel } from "@/components/app/ui-bits";
import { ProductBars, RevenueChart, StatusPie } from "@/components/app/charts";
import { businessQuery, ordersQuery } from "@/lib/data";
import { computeStats } from "@/lib/stats";
import { formatMoney } from "@/lib/format";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/analytics")({
  head: () => ({ meta: [{ title: "Analytics — OrderFlow AI" }, { name: "description", content: "Revenue and order reports." }, { property: "og:title", content: "Analytics — OrderFlow AI" }, { property: "og:description", content: "Revenue and order reports." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }),
  component: Analytics,
});

function Analytics() {
  const orders = useQuery(ordersQuery);
  const business = useQuery(businessQuery);
  const [days, setDays] = useState(30);
  const currency = business.data?.currency ?? "EGP";
  if (orders.isPending) return <LoadingBlock rows={5} />;
  if (orders.isError) return <ErrorBox message={orders.error.message} onRetry={() => orders.refetch()} />;
  const cutoff = Date.now() - days * 86400000;
  const s = computeStats(orders.data.filter((o) => new Date(o.created_at).getTime() >= cutoff), days);
  const kpis = [
    ["Revenue", formatMoney(s.revenue, currency)], ["Orders", String(s.total)], ["Avg. order", formatMoney(s.avgOrder, currency)],
    ["Completion rate", `${Math.round(s.completionRate * 100)}%`], ["Returning customers", `${Math.round(s.retentionRate * 100)}%`],
  ];
  return (
    <div className="space-y-6">
      <PageHeader title="Analytics" description="How your business is performing."
        actions={<div className="flex rounded-lg bg-muted p-1 text-xs font-medium">{[7, 30, 90].map((d) => (
          <button key={d} onClick={() => setDays(d)} className={cn("rounded-md px-3 py-1", days === d ? "bg-card shadow-card" : "text-muted-foreground")}>{d}d</button>
        ))}</div>} />
      <div className="grid gap-4 sm:grid-cols-3 lg:grid-cols-5">
        {kpis.map(([k, v]) => <div key={k} className="rounded-2xl border bg-card p-4 shadow-card"><div className="text-xs text-muted-foreground">{k}</div><div className="mt-2 text-xl font-semibold tabular-nums">{v}</div></div>)}
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <Panel title="Revenue"><RevenueChart data={s.series} /></Panel>
        <Panel title="Order volume"><RevenueChart data={s.series} dataKey="orders" /></Panel>
        <Panel title="Best-selling products">{s.bestSellers.length ? <ProductBars data={s.bestSellers} /> : <p className="py-8 text-center text-sm text-muted-foreground">No sales in this period</p>}</Panel>
        <Panel title="Status breakdown">{s.distribution.length ? <StatusPie data={s.distribution} /> : <p className="py-8 text-center text-sm text-muted-foreground">No orders in this period</p>}</Panel>
      </div>
    </div>
  );
}
