import { queryOptions } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import type { Database } from "@/integrations/supabase/types";
import { computeTotals } from "./order-math";
import type { OrderStatus, PaymentStatus } from "./format";

export type Business = Database["public"]["Tables"]["businesses"]["Row"];
export type Product = Database["public"]["Tables"]["products"]["Row"];
export type Customer = Database["public"]["Tables"]["customers"]["Row"];
export type Order = Database["public"]["Tables"]["orders"]["Row"];
export type OrderItem = Database["public"]["Tables"]["order_items"]["Row"];
export type OrderWithItems = Order & { order_items: OrderItem[] };

function unwrap<T>(res: { data: T; error: { message: string } | null }): NonNullable<T> {
  if (res.error) throw new Error(res.error.message);
  if (res.data == null) throw new Error("No data returned");
  return res.data as NonNullable<T>;
}

export const businessQuery = queryOptions<Business | null>({
  queryKey: ["business"],
  queryFn: async () => {
    const { data: u } = await supabase.auth.getUser();
    if (!u.user) return null;
    const res = await supabase.from("businesses").select("*").eq("user_id", u.user.id).maybeSingle();
    if (res.error) throw new Error(res.error.message);
    return res.data;
  },
});

export const ordersQuery = queryOptions({
  queryKey: ["orders"],
  queryFn: async () =>
    unwrap(await supabase.from("orders").select("*, order_items(*)").order("created_at", { ascending: false })) as OrderWithItems[],
});

export const productsQuery = queryOptions({
  queryKey: ["products"],
  queryFn: async () => unwrap(await supabase.from("products").select("*").order("name")),
});

export const customersQuery = queryOptions({
  queryKey: ["customers"],
  queryFn: async () => unwrap(await supabase.from("customers").select("*").order("created_at", { ascending: false })),
});

export interface OrderInput {
  customer_name: string;
  customer_phone: string;
  delivery_address: string;
  status: OrderStatus;
  payment_status: PaymentStatus;
  delivery_fee: number;
  notes: string;
  source: string;
  items: { product_id: string | null; product_name: string; quantity: number; unit_price: number }[];
}

async function findOrCreateCustomer(input: OrderInput) {
  const phone = input.customer_phone.trim();
  if (phone) {
    const existing = unwrap(await supabase.from("customers").select("id").eq("phone", phone).limit(1));
    const first = existing[0];
    if (first) {
      await supabase
        .from("customers")
        .update({ name: input.customer_name, ...(input.delivery_address ? { address: input.delivery_address } : {}) })
        .eq("id", first.id);
      return first.id;
    }
  }
  const created = unwrap(
    await supabase
      .from("customers")
      .insert({ name: input.customer_name, phone: phone || null, address: input.delivery_address || null })
      .select("id")
      .single(),
  );
  return created.id;
}

export async function saveOrder(input: OrderInput, orderId?: string) {
  const items = input.items.filter((i) => i.product_name.trim() && i.quantity > 0);
  if (!input.customer_name.trim()) throw new Error("Customer name is required");
  if (items.length === 0) throw new Error("Add at least one product");
  const totals = computeTotals(items, input.delivery_fee);
  const customer_id = await findOrCreateCustomer(input);
  const row = {
    customer_id,
    customer_name: input.customer_name.trim(),
    customer_phone: input.customer_phone.trim() || null,
    delivery_address: input.delivery_address.trim() || null,
    status: input.status,
    payment_status: input.payment_status,
    notes: input.notes.trim() || null,
    source: input.source,
    ...totals,
    updated_at: new Date().toISOString(),
  };
  let id = orderId;
  if (id) {
    unwrap(await supabase.from("orders").update(row).eq("id", id).select("id"));
    unwrap(await supabase.from("order_items").delete().eq("order_id", id).select("id"));
  } else {
    id = unwrap(await supabase.from("orders").insert(row).select("id").single()).id;
  }
  const oid: string = id;
  unwrap(await supabase.from("order_items").insert(items.map((i) => ({ ...i, order_id: oid }))).select("id"));
  return oid;
}

export async function deleteOrder(id: string) {
  unwrap(await supabase.from("orders").delete().eq("id", id).select("id"));
}
