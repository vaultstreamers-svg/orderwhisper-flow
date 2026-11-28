import { useState, type FormEvent } from "react";
import { useQuery } from "@tanstack/react-query";
import { Loader2, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { businessQuery, productsQuery, type OrderInput } from "@/lib/data";
import { computeTotals } from "@/lib/order-math";
import { formatMoney, ORDER_STATUSES, PAYMENT_STATUSES, STATUS_LABEL } from "@/lib/format";
import { cn } from "@/lib/utils";

const selectCls = "h-9 w-full rounded-md border border-input bg-background px-3 text-sm";

export function emptyOrder(fee: number): OrderInput {
  return {
    customer_name: "", customer_phone: "", delivery_address: "", status: "new", payment_status: "unpaid",
    delivery_fee: fee, notes: "", source: "manual", items: [{ product_id: null, product_name: "", quantity: 1, unit_price: 0 }],
  };
}

export function OrderForm({
  initial, onSubmit, submitLabel, missingFields = [],
}: { initial: OrderInput; onSubmit: (v: OrderInput) => Promise<void>; submitLabel: string; missingFields?: string[] }) {
  const [v, setV] = useState<OrderInput>(initial);
  const [busy, setBusy] = useState(false);
  const products = useQuery(productsQuery);
  const business = useQuery(businessQuery);
  const currency = business.data?.currency ?? "EGP";
  const totals = computeTotals(v.items, v.delivery_fee);
  const set = <K extends keyof OrderInput>(k: K, val: OrderInput[K]) => setV((p) => ({ ...p, [k]: val }));
  const setItem = (i: number, patch: Partial<OrderInput["items"][number]>) =>
    setV((p) => ({ ...p, items: p.items.map((it, idx) => (idx === i ? { ...it, ...patch } : it)) }));
  const flag = (field: string) => missingFields.some((m) => m.toLowerCase().includes(field));

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    try { await onSubmit(v); } finally { setBusy(false); }
  }

  return (
    <form onSubmit={submit} className="space-y-5">
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="cname">Customer name</Label>
          <Input id="cname" required value={v.customer_name} onChange={(e) => set("customer_name", e.target.value)} className={cn(flag("name") && !v.customer_name && "border-warning ring-2 ring-warning/30")} />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="cphone">Phone</Label>
          <Input id="cphone" value={v.customer_phone} onChange={(e) => set("customer_phone", e.target.value)} className={cn(flag("phone") && !v.customer_phone && "border-warning ring-2 ring-warning/30")} />
        </div>
        <div className="space-y-1.5 sm:col-span-2">
          <Label htmlFor="caddr">Delivery address</Label>
          <Input id="caddr" value={v.delivery_address} onChange={(e) => set("delivery_address", e.target.value)} className={cn(flag("address") && !v.delivery_address && "border-warning ring-2 ring-warning/30")} />
        </div>
      </div>

      <div>
        <Label>Products</Label>
        <div className="mt-2 space-y-2">
          {v.items.map((it, i) => (
            <div key={i} className="grid grid-cols-[minmax(0,1fr)_64px_96px_auto] items-center gap-2">
              <div className="min-w-0">
                <Input
                  aria-label={`Product ${i + 1}`}
                  list="catalog"
                  value={it.product_name}
                  placeholder="Product"
                  onChange={(e) => {
                    const match = products.data?.find((p) => p.name.toLowerCase() === e.target.value.toLowerCase());
                    setItem(i, match ? { product_name: match.name, product_id: match.id, unit_price: Number(match.price) } : { product_name: e.target.value, product_id: null });
                  }}
                />
              </div>
              <Input aria-label="Quantity" type="number" min="1" value={it.quantity} onChange={(e) => setItem(i, { quantity: Number(e.target.value) })} />
              <Input aria-label="Unit price" type="number" min="0" step="0.01" value={it.unit_price} onChange={(e) => setItem(i, { unit_price: Number(e.target.value) })} />
              <Button type="button" variant="ghost" size="icon" aria-label="Remove item" disabled={v.items.length === 1}
                onClick={() => setV((p) => ({ ...p, items: p.items.filter((_, idx) => idx !== i) }))}>
                <Trash2 />
              </Button>
            </div>
          ))}
          <datalist id="catalog">{products.data?.map((p) => <option key={p.id} value={p.name} />)}</datalist>
          <Button type="button" variant="outline" size="sm" onClick={() => setV((p) => ({ ...p, items: [...p.items, { product_id: null, product_name: "", quantity: 1, unit_price: 0 }] }))}>
            <Plus /> Add product
          </Button>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <div className="space-y-1.5">
          <Label htmlFor="ostatus">Status</Label>
          <select id="ostatus" className={selectCls} value={v.status} onChange={(e) => set("status", e.target.value as OrderInput["status"])}>
            {ORDER_STATUSES.map((s) => <option key={s} value={s}>{STATUS_LABEL[s]}</option>)}
          </select>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="opay">Payment</Label>
          <select id="opay" className={cn(selectCls, "capitalize")} value={v.payment_status} onChange={(e) => set("payment_status", e.target.value as OrderInput["payment_status"])}>
            {PAYMENT_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="ofee">Delivery fee</Label>
          <Input id="ofee" type="number" min="0" step="0.01" value={v.delivery_fee} onChange={(e) => set("delivery_fee", Number(e.target.value))} />
        </div>
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="onotes">Notes</Label>
        <Textarea id="onotes" rows={2} value={v.notes} onChange={(e) => set("notes", e.target.value)} />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-muted p-4">
        <div className="text-sm text-muted-foreground">
          Subtotal {formatMoney(totals.subtotal, currency)} · Delivery {formatMoney(totals.delivery_fee, currency)}
        </div>
        <div className="text-lg font-semibold">{formatMoney(totals.total, currency)}</div>
      </div>
      <Button type="submit" className="w-full" disabled={busy}>{busy && <Loader2 className="animate-spin" />}{submitLabel}</Button>
    </form>
  );
}
