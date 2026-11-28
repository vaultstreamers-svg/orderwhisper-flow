import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { AlertTriangle, ImageIcon, Package, Pencil, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { EmptyState, ErrorBox, LoadingBlock, PageHeader } from "@/components/app/ui-bits";
import { supabase } from "@/integrations/supabase/client";
import { businessQuery, productsQuery, type Product } from "@/lib/data";
import { formatMoney } from "@/lib/format";

export const Route = createFileRoute("/_authenticated/products")({
  head: () => ({ meta: [{ title: "Products — OrderFlow AI" }, { name: "description", content: "Your product catalog and stock." }, { property: "og:title", content: "Products — OrderFlow AI" }, { property: "og:description", content: "Your product catalog and stock." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }),
  component: ProductsPage,
});

type Draft = { name: string; description: string; price: string; stock: string; low_stock_threshold: string; image_url: string };
const blank: Draft = { name: "", description: "", price: "0", stock: "0", low_stock_threshold: "5", image_url: "" };

function ProductsPage() {
  const qc = useQueryClient();
  const products = useQuery(productsQuery);
  const business = useQuery(businessQuery);
  const currency = business.data?.currency ?? "EGP";
  const [editing, setEditing] = useState<Product | "new" | null>(null);
  const [draft, setDraft] = useState<Draft>(blank);

  const open = (p: Product | "new") => {
    setEditing(p);
    setDraft(p === "new" ? blank : { name: p.name, description: p.description ?? "", price: String(p.price), stock: String(p.stock), low_stock_threshold: String(p.low_stock_threshold), image_url: p.image_url ?? "" });
  };

  const save = useMutation({
    mutationFn: async () => {
      const row = { name: draft.name.trim(), description: draft.description.trim() || null, price: Number(draft.price) || 0, stock: Math.round(Number(draft.stock) || 0), low_stock_threshold: Math.round(Number(draft.low_stock_threshold) || 0), image_url: draft.image_url.trim() || null };
      const res = editing && editing !== "new" ? await supabase.from("products").update(row).eq("id", editing.id) : await supabase.from("products").insert(row);
      if (res.error) throw new Error(res.error.message);
    },
    onSuccess: async () => { await qc.invalidateQueries({ queryKey: ["products"] }); toast.success("Product saved"); setEditing(null); },
    onError: (e) => toast.error(e.message),
  });
  const del = useMutation({
    mutationFn: async (id: string) => { const r = await supabase.from("products").delete().eq("id", id); if (r.error) throw new Error(r.error.message); },
    onSuccess: async () => { await qc.invalidateQueries({ queryKey: ["products"] }); toast.success("Product deleted"); },
    onError: (e) => toast.error(e.message),
  });

  const low = (products.data ?? []).filter((p) => p.stock <= p.low_stock_threshold);
  const f = (k: keyof Draft) => ({ value: draft[k], onChange: (e: { target: { value: string } }) => setDraft((d) => ({ ...d, [k]: e.target.value })) });

  return (
    <div>
      <PageHeader title="Products" description="Your catalog. The AI Assistant matches messages to these products." actions={<Button onClick={() => open("new")}><Plus /> Add product</Button>} />
      {low.length > 0 && (
        <div className="mb-4 flex items-center gap-2 rounded-xl border border-warning/40 bg-warning/10 px-4 py-3 text-sm">
          <AlertTriangle className="size-4 shrink-0" /> {low.length} product{low.length > 1 ? "s are" : " is"} low on stock: {low.map((p) => p.name).join(", ")}
        </div>
      )}
      {products.isPending ? <LoadingBlock /> : products.isError ? <ErrorBox message={products.error.message} onRetry={() => products.refetch()} /> :
        products.data.length === 0 ? <EmptyState icon={Package} title="No products yet" body="Add the things you sell so orders can be priced automatically." action={<Button onClick={() => open("new")}><Plus /> Add product</Button>} /> : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {products.data.map((p) => (
              <div key={p.id} className="group overflow-hidden rounded-2xl border bg-card shadow-card animate-rise">
                <div className="aspect-[4/3] bg-muted">
                  {p.image_url ? <img src={p.image_url} alt={p.name} loading="lazy" className="size-full object-cover" /> : <div className="grid size-full place-items-center text-muted-foreground"><ImageIcon className="size-6" /></div>}
                </div>
                <div className="p-4">
                  <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-2">
                    <h3 className="truncate font-medium">{p.name}</h3>
                    <span className="font-semibold tabular-nums">{formatMoney(Number(p.price), currency)}</span>
                  </div>
                  <div className="mt-2 flex items-center justify-between">
                    <span className={`text-xs ${p.stock <= p.low_stock_threshold ? "font-medium text-destructive" : "text-muted-foreground"}`}>{p.stock} in stock</span>
                    <div className="flex">
                      <Button variant="ghost" size="icon" aria-label={`Edit ${p.name}`} onClick={() => open(p)}><Pencil /></Button>
                      <Button variant="ghost" size="icon" aria-label={`Delete ${p.name}`} onClick={() => { if (confirm(`Delete ${p.name}?`)) del.mutate(p.id); }}><Trash2 /></Button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      <Dialog open={!!editing} onOpenChange={(o) => !o && setEditing(null)}>
        <DialogContent>
          <DialogHeader><DialogTitle>{editing === "new" ? "Add product" : "Edit product"}</DialogTitle></DialogHeader>
          <form className="space-y-4" onSubmit={(e: FormEvent) => { e.preventDefault(); save.mutate(); }}>
            <div className="space-y-1.5"><Label htmlFor="pname">Name</Label><Input id="pname" required {...f("name")} /></div>
            <div className="space-y-1.5"><Label htmlFor="pdesc">Description</Label><Textarea id="pdesc" rows={2} {...f("description")} /></div>
            <div className="grid grid-cols-3 gap-3">
              <div className="space-y-1.5"><Label htmlFor="pprice">Price</Label><Input id="pprice" type="number" min="0" step="0.01" {...f("price")} /></div>
              <div className="space-y-1.5"><Label htmlFor="pstock">Stock</Label><Input id="pstock" type="number" min="0" {...f("stock")} /></div>
              <div className="space-y-1.5"><Label htmlFor="plow">Alert at</Label><Input id="plow" type="number" min="0" {...f("low_stock_threshold")} /></div>
            </div>
            <div className="space-y-1.5"><Label htmlFor="pimg">Image URL</Label><Input id="pimg" type="url" placeholder="https://…" {...f("image_url")} /></div>
            <Button type="submit" className="w-full" disabled={save.isPending}>Save product</Button>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
