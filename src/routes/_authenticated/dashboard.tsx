import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { CheckCircle2, Clock, DollarSign, Package, Plus, ShoppingBag, Sparkles, UserPlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { EmptyState, ErrorBox, LoadingBlock, PageHeader, Panel, StatusBadge } from "@/components/app/ui-bits";
import { ProductBars, RevenueChart, StatusPie } from "@/components/app/charts";
import { businessQuery, ordersQuery, productsQuery } from "@/lib/data";
import { computeStats, insights } from "@/lib/stats";
import { formatDate, formatMoney } from "@/lib/format";

export const Route = createFileRoute("/_authenticated/dashboard")({
  head: () => ({ meta: [{ title: "Dashboard — OrderFlow AI" }, { name: "description", content: "Your business at a glance." }, { property: "og:title", content: "Dashboard — OrderFlow AI" }, { property: "og:description", content: "Your business at a glance." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }),
  component: Dashboard,
});

function Stat({ label, value, icon: Icon, hint }: { label: string; value: string; icon: typeof DollarSign; hint?: string }) {
  return (
    <div className="rounded-2xl border bg-card p-5 shadow-card animate-rise">
      <div className="flex items-center justify-between text-sm text-muted-foreground">{label}<Icon className="size-4" /></div>
      <div className="mt-3 text-2xl font-semibold tracking-tight tabular-nums">{value}</div>
      {hint && <div className="mt-1 text-xs text-muted-foreground">{hint}</div>}
    </div>
  );
}

function Dashboard() {
  const orders = useQuery(ordersQuery);
  const products = useQuery(productsQuery);
  const business = useQuery(businessQuery);
  const currency = business.data?.currency ?? "EGP";

  if (orders.isPending) return <LoadingBlock rows={6} />;
  if (orders.isError) return <ErrorBox message={orders.error.message} onRetry={() => orders.refetch()} />;
  const s = computeStats(orders.data);
  const lowStock = (products.data ?? []).filter((p) => p.stock <= p.low_stock_threshold).map((p) => p.name);

  return (
    <div className="space-y-6">
      <PageHeader title={`Good to see you${business.data ? `, ${business.data.name}` : ""}`} description="Here's what's happening with your orders."
        actions={<>
          <Button variant="outline" asChild className="hidden sm:inline-flex"><Link to="/assistant"><Sparkles className="text-violet" /> AI Assistant</Link></Button>
          <Button asChild><Link to="/orders" search={{ new: true }}><Plus /> New order</Link></Button>
        </>} />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Stat label="Revenue" value={formatMoney(s.revenue, currency)} icon={DollarSign} hint={`Avg. ${formatMoney(s.avgOrder, currency)} per order`} />
        <Stat label="Total orders" value={String(s.total)} icon={ShoppingBag} />
        <Stat label="Pending" value={String(s.pending)} icon={Clock} hint="New → Shipped" />
        <Stat label="Completed" value={String(s.completed)} icon={CheckCircle2} hint={`${Math.round(s.completionRate * 100)}% completion rate`} />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Panel title="Revenue · last 30 days" className="lg:col-span-2"><RevenueChart data={s.series} /></Panel>
        <Panel title="Order status">
          {s.distribution.length ? <StatusPie data={s.distribution} /> : <p className="py-10 text-center text-sm text-muted-foreground">No orders yet</p>}
        </Panel>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Panel title="Recent orders" className="lg:col-span-2" action={<Link to="/orders" className="text-xs font-medium text-primary hover:underline">View all</Link>}>
          {orders.data.length === 0 ? (
            <EmptyState icon={ShoppingBag} title="No orders yet" body="Paste a customer message into the AI Assistant to create your first order." action={<Button asChild size="sm"><Link to="/assistant"><Sparkles /> Try the AI Assistant</Link></Button>} />
          ) : (
            <ul className="divide-y">
              {orders.data.slice(0, 6).map((o) => (
                <li key={o.id} className="grid grid-cols-[minmax(0,1fr)_auto_auto] items-center gap-4 py-3 text-sm">
                  <div className="min-w-0"><div className="truncate font-medium">{o.customer_name}</div><div className="text-xs text-muted-foreground">#{o.order_number} · {formatDate(o.created_at)}</div></div>
                  <StatusBadge status={o.status} />
                  <div className="w-24 text-right font-medium tabular-nums">{formatMoney(Number(o.total), currency)}</div>
                </li>
              ))}
            </ul>
          )}
        </Panel>
        <div className="space-y-4">
          <section className="relative overflow-hidden rounded-2xl bg-sidebar p-5 text-sidebar-foreground shadow-card animate-rise">
            <div className="absolute -right-10 -top-10 size-40 rounded-full bg-brand opacity-30 blur-2xl" />
            <h2 className="relative flex items-center gap-2 text-sm font-semibold text-sidebar-accent-foreground"><Sparkles className="size-4" /> Business insights</h2>
            <ul className="relative mt-3 space-y-2.5 text-sm">
              {insights(s, lowStock).map((t) => <li key={t} className="flex gap-2"><span className="mt-2 size-1 shrink-0 rounded-full bg-sidebar-primary" />{t}</li>)}
            </ul>
          </section>
          <Panel title="Quick actions">
            <div className="grid grid-cols-2 gap-2">
              <Button variant="outline" size="sm" asChild><Link to="/orders" search={{ new: true }}><Plus /> Order</Link></Button>
              <Button variant="outline" size="sm" asChild><Link to="/assistant"><Sparkles /> Parse chat</Link></Button>
              <Button variant="outline" size="sm" asChild><Link to="/products"><Package /> Product</Link></Button>
              <Button variant="outline" size="sm" asChild><Link to="/customers"><UserPlus /> Customers</Link></Button>
            </div>
          </Panel>
        </div>
      </div>

      <Panel title="Best-selling products">
        {s.bestSellers.length ? <ProductBars data={s.bestSellers} /> : <p className="py-8 text-center text-sm text-muted-foreground">Sales will show here once you have orders.</p>}
      </Panel>
    </div>
  );
}
