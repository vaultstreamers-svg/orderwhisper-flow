import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState, type FormEvent } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PageHeader, Panel, LoadingBlock } from "@/components/app/ui-bits";
import { supabase } from "@/integrations/supabase/client";
import { businessQuery } from "@/lib/data";
import { CURRENCIES } from "@/lib/currencies";

export const Route = createFileRoute("/_authenticated/settings")({
  head: () => ({ meta: [{ title: "Settings — OrderFlow AI" }, { name: "description", content: "Business and account settings." }, { property: "og:title", content: "Settings — OrderFlow AI" }, { property: "og:description", content: "Business and account settings." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }),
  component: SettingsPage,
});

function SettingsPage() {
  const qc = useQueryClient();
  const business = useQuery(businessQuery);
  const [form, setForm] = useState({ name: "", logo_url: "", currency: "EGP", delivery_fee: "0", phone: "", city: "" });
  const [email, setEmail] = useState("");
  const [pw, setPw] = useState({ current: "", next: "" });

  useEffect(() => {
    const b = business.data;
    if (b) setForm({ name: b.name, logo_url: b.logo_url ?? "", currency: b.currency, delivery_fee: String(b.delivery_fee), phone: b.phone ?? "", city: b.city ?? "" });
    supabase.auth.getUser().then(({ data }) => setEmail(data.user?.email ?? ""));
  }, [business.data]);

  const save = useMutation({
    mutationFn: async () => {
      if (!business.data) return;
      const r = await supabase.from("businesses").update({
        name: form.name.trim(), logo_url: form.logo_url.trim() || null, currency: form.currency, delivery_fee: Number(form.delivery_fee) || 0,
        phone: form.phone.trim() || null, city: form.city.trim() || null, updated_at: new Date().toISOString(),
      }).eq("user_id", business.data.user_id);
      if (r.error) throw new Error(r.error.message);
    },
    onSuccess: async () => { await qc.invalidateQueries({ queryKey: ["business"] }); toast.success("Settings saved"); },
    onError: (e) => toast.error(e.message),
  });
  const changePw = useMutation({
    mutationFn: async () => {
      const r = await supabase.auth.updateUser({ password: pw.next, current_password: pw.current } as Parameters<typeof supabase.auth.updateUser>[0]);
      if (r.error) throw new Error(r.error.message);
    },
    onSuccess: () => { setPw({ current: "", next: "" }); toast.success("Password updated"); },
    onError: (e) => toast.error(e.message),
  });

  if (business.isPending) return <LoadingBlock />;
  const f = (k: keyof typeof form) => ({ value: form[k], onChange: (e: { target: { value: string } }) => setForm((s) => ({ ...s, [k]: e.target.value })) });

  return (
    <div className="max-w-3xl space-y-6">
      <PageHeader title="Settings" description="Manage your business profile and account." />
      <Panel title="Business profile">
        <form className="space-y-4" onSubmit={(e: FormEvent) => { e.preventDefault(); save.mutate(); }}>
          <div className="flex items-center gap-4">
            {form.logo_url ? <img src={form.logo_url} alt="Logo" className="size-14 rounded-xl border object-cover" /> : <div className="grid size-14 place-items-center rounded-xl bg-brand text-lg font-semibold text-primary-foreground">{form.name.slice(0, 1).toUpperCase()}</div>}
            <div className="flex-1 space-y-1.5"><Label htmlFor="slogo">Logo URL</Label><Input id="slogo" type="url" placeholder="https://…" {...f("logo_url")} /></div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5"><Label htmlFor="sname">Business name</Label><Input id="sname" required {...f("name")} /></div>
            <div className="space-y-1.5"><Label htmlFor="sphone">Business phone</Label><Input id="sphone" {...f("phone")} /></div>
            <div className="space-y-1.5"><Label htmlFor="scity">City</Label><Input id="scity" {...f("city")} /></div>
            <div className="space-y-1.5"><Label htmlFor="scur">Currency</Label>
              <select id="scur" className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm" {...f("currency")}>{CURRENCIES.map((c) => <option key={c}>{c}</option>)}</select>
            </div>
            <div className="space-y-1.5"><Label htmlFor="sfee">Default delivery fee</Label><Input id="sfee" type="number" min="0" step="0.01" {...f("delivery_fee")} /></div>
          </div>
          <Button type="submit" disabled={save.isPending}>Save changes</Button>
        </form>
      </Panel>
      <Panel title="Account">
        <p className="text-sm text-muted-foreground">Signed in as <span className="font-medium text-foreground">{email}</span></p>
        <form className="mt-4 grid gap-4 sm:grid-cols-2" onSubmit={(e: FormEvent) => { e.preventDefault(); changePw.mutate(); }}>
          <div className="space-y-1.5"><Label htmlFor="pwc">Current password</Label><Input id="pwc" type="password" required value={pw.current} onChange={(e) => setPw((p) => ({ ...p, current: e.target.value }))} /></div>
          <div className="space-y-1.5"><Label htmlFor="pwn">New password</Label><Input id="pwn" type="password" minLength={6} required value={pw.next} onChange={(e) => setPw((p) => ({ ...p, next: e.target.value }))} /></div>
          <div><Button type="submit" variant="outline" disabled={changePw.isPending}>Update password</Button></div>
        </form>
      </Panel>
    </div>
  );
}
