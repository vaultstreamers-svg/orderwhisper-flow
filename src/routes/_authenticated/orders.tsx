import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { MoreHorizontal, Plus, Search, ShoppingBag } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { EmptyState, ErrorBox, LoadingBlock, PageHeader, PaymentBadge, StatusBadge } from "@/components/app/ui-bits";
import { OrderForm, emptyOrder } from "@/components/app/order-form";
import { businessQuery, deleteOrder, ordersQuery, saveOrder, type OrderInput, type OrderWithItems } from "@/lib/data";
import { formatDate, formatMoney, ORDER_STATUSES, STATUS_LABEL, type OrderStatus } from "@/lib/format";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/orders")({
  validateSearch: (s: Record<string, unknown>): { q?: string | undefined; status?: string | undefined; new?: boolean | undefined } => ({
    ...(typeof s["q"] === "string" && s["q"] ? { q: s["q"] } : {}),
    ...(typeof s["status"] === "string" ? { status: s["status"] } : {}),
    ...(s["new"] === true || s["new"] === "true" ? { new: true } : {}),
  }),
  head: () => ({ meta: [{ title: "Orders — OrderFlow AI" }, { name: "description", content: "Manage and track your orders." }, { property: "og:title", content: "Orders — OrderFlow AI" }, { property: "og:description", content: "Manage and track your orders." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }),
  component: OrdersPage,
});

function toInput(o: OrderWithItems): OrderInput {
  return {
    customer_name: o.customer_name, customer_phone: o.customer_phone ?? "", delivery_address: o.delivery_address ?? "",
    status: o.status, payment_status: o.payment_status, delivery_fee: Number(o.delivery_fee), notes: o.notes ?? "", source: o.source,
    items: o.order_items.map((i) => ({ product_id: i.product_id, product_name: i.product_name, quantity: i.quantity, unit_price: Number(i.unit_price) })),
  };
}

function OrdersPage() {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const qc = useQueryClient();
  const orders = useQuery(ordersQuery);
  const business = useQuery(businessQuery);
  const currency = business.data?.currency ?? "EGP";
  const [editing, setEditing] = useState<OrderWithItems | null>(null);
  const [deleting, setDeleting] = useState<OrderWithItems | null>(null);
  const creating = !!search.new;

  const invalidate = () => Promise.all([qc.invalidateQueries({ queryKey: ["orders"] }), qc.invalidateQueries({ queryKey: ["customers"] })]);
  const del = useMutation({
    mutationFn: (id: string) => deleteOrder(id),
    onSuccess: async () => { await invalidate(); toast.success("Order deleted"); setDeleting(null); },
    onError: (e) => toast.error(e.message),
  });
  const quickStatus = useMutation({
    mutationFn: async ({ o, status }: { o: OrderWithItems; status: OrderStatus }) => saveOrder({ ...toInput(o), status }, o.id),
    onSuccess: () => invalidate(),
    onError: (e) => toast.error(e.message),
  });

  const q = (search.q ?? "").toLowerCase();
  const filtered = (orders.data ?? []).filter((o) =>
    (!search.status || o.status === search.status) &&
    (!q || o.customer_name.toLowerCase().includes(q) || (o.customer_phone ?? "").includes(q) || String(o.order_number).includes(q)),
  );

  return (
    <div>
      <PageHeader title="Orders" description="Create, track and update every order in one place."
        actions={<Button onClick={() => navigate({ search: (p) => ({ ...p, new: true }) })}><Plus /> New order</Button>} />

      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative sm:w-72">
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input className="pl-9" placeholder="Search name, phone or #" value={search.q ?? ""}
            onChange={(e) => navigate({ search: (p) => ({ ...p, q: e.target.value || undefined }), replace: true })} />
        </div>
        <div className="flex flex-wrap gap-1">
          {[undefined, ...ORDER_STATUSES].map((s) => (
            <button key={s ?? "all"} onClick={() => navigate({ search: (p) => ({ ...p, status: s }), replace: true })}
              className={cn("rounded-full px-3 py-1 text-xs font-medium transition-colors", search.status === s ? "bg-foreground text-background" : "text-muted-foreground hover:bg-muted")}>
              {s ? STATUS_LABEL[s] : "All"}
            </button>
          ))}
        </div>
      </div>

      {orders.isPending ? <LoadingBlock rows={6} /> : orders.isError ? <ErrorBox message={orders.error.message} onRetry={() => orders.refetch()} /> :
        filtered.length === 0 ? (
          <EmptyState icon={ShoppingBag} title={orders.data.length ? "No matching orders" : "No orders yet"}
            body={orders.data.length ? "Try a different search or filter." : "Create your first order manually or paste a chat message into the AI Assistant."}
            action={!orders.data.length && <Button onClick={() => navigate({ search: { new: true } })}><Plus /> New order</Button>} />
        ) : (
          <div className="overflow-hidden rounded-2xl border bg-card shadow-card">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="border-b bg-muted/50 text-left text-xs text-muted-foreground">
                  <tr>
                    <th className="px-4 py-3 font-medium">Order</th><th className="px-4 py-3 font-medium">Customer</th>
                    <th className="hidden px-4 py-3 font-medium md:table-cell">Items</th><th className="px-4 py-3 font-medium">Status</th>
                    <th className="hidden px-4 py-3 font-medium sm:table-cell">Payment</th><th className="px-4 py-3 text-right font-medium">Total</th><th className="w-10" />
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((o) => (
                    <tr key={o.id} className="border-b last:border-0 transition-colors hover:bg-muted/40">
                      <td className="px-4 py-3"><div className="font-medium">#{o.order_number}</div><div className="text-xs text-muted-foreground">{formatDate(o.created_at)}</div></td>
                      <td className="px-4 py-3"><div className="font-medium">{o.customer_name}</div><div className="max-w-48 truncate text-xs text-muted-foreground">{o.customer_phone ?? "—"} · {o.delivery_address ?? "No address"}</div></td>
                      <td className="hidden max-w-56 truncate px-4 py-3 text-muted-foreground md:table-cell">{o.order_items.map((i) => `${i.quantity}× ${i.product_name}`).join(", ")}</td>
                      <td className="px-4 py-3">
                        <DropdownMenu>
                          <DropdownMenuTrigger aria-label="Change status"><StatusBadge status={o.status} /></DropdownMenuTrigger>
                          <DropdownMenuContent>
                            {ORDER_STATUSES.map((s) => <DropdownMenuItem key={s} onClick={() => quickStatus.mutate({ o, status: s })}>{STATUS_LABEL[s]}</DropdownMenuItem>)}
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </td>
                      <td className="hidden px-4 py-3 sm:table-cell"><PaymentBadge status={o.payment_status} /></td>
                      <td className="px-4 py-3 text-right font-medium tabular-nums">{formatMoney(Number(o.total), currency)}</td>
                      <td className="px-2 py-3">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild><Button variant="ghost" size="icon" aria-label="Order actions"><MoreHorizontal /></Button></DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={() => setEditing(o)}>Edit</DropdownMenuItem>
                            <DropdownMenuItem className="text-destructive" onClick={() => setDeleting(o)}>Delete</DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

      <Dialog open={creating || !!editing} onOpenChange={(open) => { if (!open) { setEditing(null); navigate({ search: (p) => ({ ...p, new: undefined }) }); } }}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
          <DialogHeader><DialogTitle>{editing ? `Edit order #${editing.order_number}` : "New order"}</DialogTitle></DialogHeader>
          {(creating || editing) && business.data && (
            <OrderForm key={editing?.id ?? "new"} initial={editing ? toInput(editing) : emptyOrder(Number(business.data.delivery_fee))}
              submitLabel={editing ? "Save changes" : "Create order"}
              onSubmit={async (v) => {
                try {
                  await saveOrder(v, editing?.id);
                  await invalidate();
                  toast.success(editing ? "Order updated" : "Order created");
                  setEditing(null);
                  navigate({ search: (p) => ({ ...p, new: undefined }) });
                } catch (e) { toast.error(e instanceof Error ? e.message : "Couldn't save"); }
              }} />
          )}
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!deleting} onOpenChange={(o) => !o && setDeleting(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete order #{deleting?.order_number}?</AlertDialogTitle>
            <AlertDialogDescription>This permanently removes the order and its items.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction className="bg-destructive text-destructive-foreground hover:bg-destructive/90" onClick={(e) => { e.preventDefault(); if (deleting) del.mutate(deleting.id); }}>Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
