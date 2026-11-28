import { useState, type FormEvent } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Logo } from "./logo";
import { CURRENCIES } from "@/lib/currencies";

export function Onboarding() {
  const qc = useQueryClient();
  const [name, setName] = useState("");
  const [currency, setCurrency] = useState("EGP");
  const [fee, setFee] = useState("0");
  const [city, setCity] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    const { data: u } = await supabase.auth.getUser();
    if (!u.user) { setBusy(false); return; }
    const { error } = await supabase.from("businesses").insert({
      user_id: u.user.id, name: name.trim(), currency, delivery_fee: Number(fee) || 0, city: city.trim() || null,
    });
    setBusy(false);
    if (error) { toast.error(error.message); return; }
    await qc.invalidateQueries({ queryKey: ["business"] });
  }

  return (
    <div className="grid min-h-screen place-items-center bg-muted px-4 py-10">
      <form onSubmit={submit} className="w-full max-w-md animate-rise rounded-2xl border bg-card p-8 shadow-card">
        <Logo />
        <h1 className="mt-8 text-xl font-semibold tracking-tight">Set up your business</h1>
        <p className="mt-1 text-sm text-muted-foreground">You can change all of this later in Settings.</p>
        <div className="mt-6 space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="bname">Business name</Label>
            <Input id="bname" required value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Mama's Kitchen" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="currency">Currency</Label>
              <select id="currency" value={currency} onChange={(e) => setCurrency(e.target.value)} className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm">
                {CURRENCIES.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="fee">Default delivery fee</Label>
              <Input id="fee" type="number" min="0" step="0.01" value={fee} onChange={(e) => setFee(e.target.value)} />
            </div>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="city">City (optional)</Label>
            <Input id="city" value={city} onChange={(e) => setCity(e.target.value)} />
          </div>
        </div>
        <Button type="submit" className="mt-6 w-full" disabled={busy || !name.trim()}>
          {busy && <Loader2 className="animate-spin" />} Continue to dashboard
        </Button>
      </form>
    </div>
  );
}
