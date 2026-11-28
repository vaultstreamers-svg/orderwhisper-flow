import { createFileRoute } from "@tanstack/react-router";
import { Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/app/ui-bits";
import { PLANS } from "@/lib/plans";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/billing")({
  head: () => ({ meta: [{ title: "Billing — OrderFlow AI" }, { name: "description", content: "Plans and billing." }, { property: "og:title", content: "Billing — OrderFlow AI" }, { property: "og:description", content: "Plans and billing." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }),
  component: Billing,
});

function Billing() {
  return (
    <div>
      <PageHeader title="Billing" description="You're on the Free plan. Paid plans are coming soon — no payment is taken yet." />
      <div className="grid gap-4 md:grid-cols-3">
        {PLANS.map((p) => (
          <div key={p.id} className={cn("relative rounded-2xl border bg-card p-6 shadow-card", p.featured && "border-primary ring-2 ring-primary/20")}>
            {p.featured && <span className="absolute -top-2.5 left-6 rounded-full bg-brand px-2.5 py-0.5 text-xs font-medium text-primary-foreground">Popular</span>}
            <h3 className="font-semibold">{p.name}</h3>
            <p className="mt-1 text-sm text-muted-foreground">{p.tagline}</p>
            <div className="mt-5 text-3xl font-semibold tracking-tight">{p.priceLabel}<span className="text-sm font-normal text-muted-foreground">{p.id === "free" ? "" : " / month"}</span></div>
            <ul className="mt-5 space-y-2 text-sm">{p.features.map((f) => <li key={f} className="flex gap-2"><Check className="mt-0.5 size-4 shrink-0 text-primary" />{f}</li>)}</ul>
            <Button className="mt-6 w-full" variant={p.id === "free" ? "outline" : "default"} disabled>{p.id === "free" ? "Current plan" : "Coming soon"}</Button>
          </div>
        ))}
      </div>
    </div>
  );
}
