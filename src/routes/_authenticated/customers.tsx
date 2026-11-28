import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Search, Users } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { EmptyState, ErrorBox, LoadingBlock, PageHeader, StatusBadge } from "@/components/app/ui-bits";
import { businessQuery, customersQuery, ordersQuery, type Customer } from "@/lib/data";
import { formatDate, formatMoney } from "@/lib/format";

export const Route = createFileRoute("/_authenticated/customers")({
  head: () => ({ meta: [{ title: "Customers — OrderFlow AI" }, { name: "description", content: "Customer profiles and history." }, { property: "og:title", content: "Customers — OrderFlow AI" }, { property: "og:description", content: "Customer profiles and history." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }),
  component: CustomersPage,
});

function CustomersPage() {
  const customers = useQuery(customersQuery);
  const orders = useQuery(ordersQuery);
  const business = useQuery(businessQuery);
  const currency = business.data?.currency ?? "EGP";
  const [q, setQ] = useState("");
  const [selected, setSelected] = useState<Customer | null>(null);

  const ordersFor = (id: string) => (orders.data ?? []).filter((o) => o.customer_id === id);
  const spend = (id: string) => ordersFor(id).filter((o) => o.status !== "cancelled").reduce((s, o) => s + Number(o.total), 0);
  const list = (customers.data ?? []).filter((c) => !q || c.name.toLowerCase().includes(q.toLowerCase()) || (c.phone ?? "").includes(q));

  return (
    <div>
      <PageHeader title="Customers" description="Created automatically from your orders." />
      <div className="relative mb-4 sm:w-72">
        <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input className="pl-9" placeholder="Search customers" value={q} onChange={(e) => setQ(e.target.value)} />
      </div>
      {customers.isPending || orders.isPending ? <LoadingBlock /> : customers.isError ? <ErrorBox message={customers.error.message} onRetry={() => customers.refetch()} /> :
        list.length === 0 ? <EmptyState icon={Users} title="No customers yet" body="Customers appear here as soon as you create orders." /> : (
          <div className="overflow-hidden rounded-2xl border bg-card shadow-card">
            <ul className="divide-y">
              {list.map((c) => (
                <li key={c.id}>
                  <button onClick={() => setSelected(c)} className="grid w-full grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 px-4 py-3 text-left text-sm transition-colors hover:bg-muted/40">
                    <div className="grid size-9 place-items-center rounded-full bg-accent font-medium text-accent-foreground">{c.name.slice(0, 1).toUpperCase()}</div>
                    <div className="min-w-0"><div className="truncate font-medium">{c.name}</div><div className="truncate text-xs text-muted-foreground">{c.phone ?? "No phone"} · {c.address ?? "No address"}</div></div>
                    <div className="text-right"><div className="font-medium tabular-nums">{formatMoney(spend(c.id), currency)}</div><div className="text-xs text-muted-foreground">{ordersFor(c.id).length} orders</div></div>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}
      <Sheet open={!!selected} onOpenChange={(o) => !o && setSelected(null)}>
        <SheetContent className="overflow-y-auto">
          {selected && (
            <>
              <SheetHeader><SheetTitle>{selected.name}</SheetTitle></SheetHeader>
              <div className="space-y-5 px-4 pb-6 text-sm">
                <dl className="grid grid-cols-2 gap-3">
                  <div className="rounded-xl bg-muted p-3"><dt className="text-xs text-muted-foreground">Total spent</dt><dd className="mt-1 font-semibold">{formatMoney(spend(selected.id), currency)}</dd></div>
                  <div className="rounded-xl bg-muted p-3"><dt className="text-xs text-muted-foreground">Orders</dt><dd className="mt-1 font-semibold">{ordersFor(selected.id).length}</dd></div>
                </dl>
                <div><div className="text-xs text-muted-foreground">Phone</div><div>{selected.phone ?? "—"}</div></div>
                <div><div className="text-xs text-muted-foreground">Address</div><div>{selected.address ?? "—"}</div></div>
                <div>
                  <h3 className="mb-2 font-semibold">Purchase history</h3>
                  <ul className="divide-y rounded-xl border">
                    {ordersFor(selected.id).map((o) => (
                      <li key={o.id} className="p-3">
                        <div className="flex items-center justify-between"><span className="font-medium">#{o.order_number}</span><StatusBadge status={o.status} /></div>
                        <div className="mt-1 text-xs text-muted-foreground">{formatDate(o.created_at)} · {o.order_items.map((i) => `${i.quantity}× ${i.product_name}`).join(", ")}</div>
                        <div className="mt-1 font-medium">{formatMoney(Number(o.total), currency)}</div>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </>
          )}
        </SheetContent>
      </Sheet>
    </div>
  );
}
