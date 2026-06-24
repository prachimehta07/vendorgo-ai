import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useRequireAuth } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";

export const Route = createFileRoute("/onboarding/vendor")({ component: VendorOnboarding });

function VendorOnboarding() {
  const { session, loading } = useRequireAuth();
  const nav = useNavigate();
  const [cartName, setCartName] = useState("");
  const [vendorName, setVendorName] = useState("");
  const [phone, setPhone] = useState("");
  const [city, setCity] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!session) return;
    supabase.from("vendors").select("id").eq("user_id", session.user.id).maybeSingle()
      .then(({ data }) => { if (data) nav({ to: "/vendor" }); });
    setVendorName(session.user.user_metadata?.display_name ?? "");
  }, [session, nav]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!session) return;
    setSaving(true);
    try {
      const { error } = await supabase.from("vendors").insert({
        user_id: session.user.id, cart_name: cartName, vendor_name: vendorName,
        phone, city,
      });
      if (error) throw error;
      await supabase.from("user_roles").insert({ user_id: session.user.id, role: "vendor" });
      toast.success("Cart created");
      nav({ to: "/vendor" });
    } catch (e: any) { toast.error(e.message); } finally { setSaving(false); }
  }

  if (loading || !session) return null;

  return (
    <div className="min-h-screen bg-background px-4 py-10">
      <div className="max-w-md mx-auto">
        <h1 className="text-2xl font-semibold tracking-tight">Set up your cart</h1>
        <p className="text-sm text-muted-foreground mt-1">A few quick details so customers can find you.</p>

        <form onSubmit={submit} className="mt-8 space-y-4">
          <div>
            <Label htmlFor="cart">Cart name</Label>
            <Input id="cart" required value={cartName} onChange={e=>setCartName(e.target.value)} placeholder="Ramesh Fresh Cart" />
          </div>
          <div>
            <Label htmlFor="vendor">Your name</Label>
            <Input id="vendor" required value={vendorName} onChange={e=>setVendorName(e.target.value)} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label htmlFor="phone">Phone</Label>
              <Input id="phone" value={phone} onChange={e=>setPhone(e.target.value)} placeholder="+91…" />
            </div>
            <div>
              <Label htmlFor="city">City</Label>
              <Input id="city" value={city} onChange={e=>setCity(e.target.value)} placeholder="Ahmedabad" />
            </div>
          </div>
          <Button type="submit" disabled={saving} className="w-full">
            {saving ? "Creating…" : "Create cart"}
          </Button>
        </form>
      </div>
    </div>
  );
}
