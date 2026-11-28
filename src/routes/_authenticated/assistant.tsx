import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { toast } from "sonner";
import { AlertTriangle, Loader2, RotateCcw, Sparkles, Wand2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { PageHeader, Panel } from "@/components/app/ui-bits";
import { OrderForm } from "@/components/app/order-form";
import { extractOrder } from "@/lib/ai.functions";
import type { ExtractedOrder } from "@/lib/ai.server";
import { businessQuery, saveOrder, type OrderInput } from "@/lib/data";

export const Route = createFileRoute("/_authenticated/assistant")({
  head: () => ({ meta: [{ title: "AI Order Assistant — OrderFlow AI" }, { name: "description", content: "Turn chat messages into orders." }, { property: "og:title", content: "AI Order Assistant — OrderFlow AI" }, { property: "og:description", content: "Turn chat messages into orders." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }),
  component: Assistant,
});

const EXAMPLE = "Hi, I need 2 chicken soups and 1 beef soup. My name is Sara, my phone is 01012345678, and I live in New Cairo.";

function Assistant() {
  const [message, setMessage] = useState("");
  const [source, setSource] = useState("whatsapp");
  const [result, setResult] = useState<ExtractedOrder | null>(null);
  const extract = useServerFn(extractOrder);
  const business = useQuery(businessQuery);
  const qc = useQueryClient();
  const navigate = useNavigate();

  const run = useMutation({
    mutationFn: () => extract({ data: { message } }),
    onSuccess: (r) => { if (r.ok) setResult(r.order); else toast.error(r.error); },
    onError: () => toast.error("Couldn't reach the AI. Please try again."),
  });

  const initial: OrderInput | null = result && business.data ? {
    customer_name: result.customer_name ?? "", customer_phone: result.customer_phone ?? "", delivery_address: result.delivery_address ?? "",
    status: "new", payment_status: "unpaid", delivery_fee: Number(business.data.delivery_fee), notes: result.notes ?? "", source,
    items: result.items.length ? result.items.map((i) => ({ product_id: i.product_id, product_name: i.product_name, quantity: i.quantity, unit_price: i.unit_price ?? 0 }))
      : [{ product_id: null, product_name: "", quantity: 1, unit_price: 0 }],
  } : null;
  const unpriced = result?.items.filter((i) => i.unit_price === null).map((i) => i.product_name) ?? [];

  return (
    <div>
      <PageHeader title="AI Order Assistant" description="Paste a WhatsApp or Instagram message. Review what the AI found, fix anything, then confirm." />
      <div className="grid gap-6 lg:grid-cols-2">
        <Panel>
          <div className="mb-3 flex items-center justify-between">
            <div className="flex gap-1 rounded-lg bg-muted p-1 text-xs font-medium">
              {["whatsapp", "instagram", "other"].map((s) => (
                <button key={s} onClick={() => setSource(s)} className={`rounded-md px-2.5 py-1 capitalize transition-colors ${source === s ? "bg-card shadow-card" : "text-muted-foreground"}`}>{s}</button>
              ))}
            </div>
            <button className="text-xs font-medium text-primary hover:underline" onClick={() => setMessage(EXAMPLE)}>Use example</button>
          </div>
          <Textarea aria-label="Customer message" rows={10} value={message} onChange={(e) => setMessage(e.target.value)} placeholder="Paste the customer's message here…" className="resize-none" />
          <div className="mt-3 flex gap-2">
            <Button className="flex-1 bg-brand shadow-glow hover:opacity-95" disabled={message.trim().length < 3 || run.isPending} onClick={() => run.mutate()}>
              {run.isPending ? <Loader2 className="animate-spin" /> : <Wand2 />} {run.isPending ? "Reading message…" : "Extract order"}
            </Button>
            {result && <Button variant="outline" onClick={() => { setResult(null); setMessage(""); }}><RotateCcw /> Reset</Button>}
          </div>
          <p className="mt-3 text-xs text-muted-foreground">The AI only fills in details that appear in the message. Anything missing is flagged for you to add.</p>
        </Panel>

        <Panel title={result ? "Review extracted order" : undefined}>
          {!result || !initial ? (
            <div className="flex h-full min-h-72 flex-col items-center justify-center text-center">
              <div className="grid size-12 place-items-center rounded-2xl bg-brand text-primary-foreground shadow-glow"><Sparkles className="size-5" /></div>
              <p className="mt-4 font-medium">Structured order appears here</p>
              <p className="mt-1 max-w-xs text-sm text-muted-foreground">Customer, products, quantities and address — ready to review.</p>
            </div>
          ) : (
            <>
              {(result.missing.length > 0 || unpriced.length > 0) && (
                <div className="mb-4 rounded-xl border border-warning/40 bg-warning/10 p-3 text-sm">
                  <div className="flex items-center gap-2 font-medium"><AlertTriangle className="size-4" /> Needs your attention</div>
                  <ul className="mt-1.5 list-disc pl-6 text-muted-foreground">
                    {result.missing.map((m) => <li key={m}>Missing: {m}</li>)}
                    {unpriced.length > 0 && <li>Not in your catalog, set a price: {unpriced.join(", ")}</li>}
                  </ul>
                </div>
              )}
              <OrderForm key={JSON.stringify(result)} initial={initial} missingFields={result.missing} submitLabel="Confirm & create order"
                onSubmit={async (v) => {
                  try {
                    await saveOrder(v);
                    await Promise.all([qc.invalidateQueries({ queryKey: ["orders"] }), qc.invalidateQueries({ queryKey: ["customers"] })]);
                    toast.success("Order created");
                    navigate({ to: "/orders" });
                  } catch (e) { toast.error(e instanceof Error ? e.message : "Couldn't save"); }
                }} />
            </>
          )}
        </Panel>
      </div>
    </div>
  );
}
