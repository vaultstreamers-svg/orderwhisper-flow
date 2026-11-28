import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, MessageSquareText, Sparkles, PackageCheck, BarChart3 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/app/logo";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "OrderFlow AI — Turn chat messages into orders" },
      { name: "description", content: "AI order management for WhatsApp, Instagram and small online stores." },
      { property: "og:title", content: "OrderFlow AI — Turn chat messages into orders" },
      { property: "og:description", content: "AI order management for WhatsApp, Instagram and small online stores." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Landing,
});

const features = [
  { icon: MessageSquareText, title: "Paste any chat", body: "Drop a WhatsApp or Instagram message. No templates, no copy-paste into spreadsheets." },
  { icon: Sparkles, title: "AI extracts the order", body: "Customer, products, quantities and address — with missing details flagged, never guessed." },
  { icon: PackageCheck, title: "Track to delivery", body: "Move orders from New to Delivered, track payment and keep stock in check." },
  { icon: BarChart3, title: "Know your numbers", body: "Revenue, best sellers and returning customers at a glance." },
];

function Landing() {
  return (
    <div className="min-h-screen bg-background">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-6 py-5">
        <Logo />
        <div className="flex items-center gap-2">
          <Button variant="ghost" asChild><Link to="/auth">Sign in</Link></Button>
          <Button asChild><Link to="/auth" search={{ mode: "signup" }}>Get started</Link></Button>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-6">
        <section className="relative py-20 text-center md:py-28">
          <div className="pointer-events-none absolute inset-x-0 top-0 -z-0 mx-auto h-72 max-w-3xl rounded-full bg-brand opacity-[0.08] blur-3xl" />
          <span className="relative inline-flex items-center gap-1.5 rounded-full border bg-card px-3 py-1 text-xs font-medium text-muted-foreground shadow-card">
            <Sparkles className="size-3.5 text-violet" /> AI order assistant for social sellers
          </span>
          <h1 className="relative mx-auto mt-6 max-w-3xl text-4xl font-semibold tracking-tight text-balance md:text-6xl">
            From messy DMs to <span className="text-brand">organized orders</span> in seconds
          </h1>
          <p className="relative mx-auto mt-5 max-w-xl text-lg text-muted-foreground">
            OrderFlow AI reads your WhatsApp and Instagram messages and turns them into orders you can confirm, track and deliver.
          </p>
          <div className="relative mt-8 flex justify-center gap-3">
            <Button size="lg" className="shadow-glow" asChild>
              <Link to="/auth" search={{ mode: "signup" }}>Start free <ArrowRight /></Link>
            </Button>
          </div>
          <div className="relative mx-auto mt-16 max-w-2xl rounded-2xl border bg-card p-5 text-left shadow-card">
            <div className="rounded-xl bg-muted p-4 text-sm">
              "Hi, I need 2 chicken soups and 1 beef soup. My name is Sara, my phone is 01012345678, and I live in New Cairo."
            </div>
            <div className="mt-4 grid grid-cols-2 gap-3 text-sm sm:grid-cols-4">
              {[["Customer", "Sara"], ["Phone", "01012345678"], ["Address", "New Cairo"], ["Items", "2× Chicken, 1× Beef"]].map(([k, v]) => (
                <div key={k} className="rounded-lg border p-3">
                  <div className="text-xs text-muted-foreground">{k}</div>
                  <div className="mt-0.5 font-medium">{v}</div>
                </div>
              ))}
            </div>
          </div>
        </section>
        <section className="grid gap-4 pb-24 sm:grid-cols-2 lg:grid-cols-4">
          {features.map((f) => (
            <div key={f.title} className="rounded-2xl border bg-card p-5 shadow-card">
              <f.icon className="size-5 text-primary" />
              <h3 className="mt-4 font-semibold">{f.title}</h3>
              <p className="mt-1.5 text-sm text-muted-foreground">{f.body}</p>
            </div>
          ))}
        </section>
      </main>
    </div>
  );
}
