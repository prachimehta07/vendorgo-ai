import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState, useRef } from "react";
import { useRequireAuth } from "@/lib/auth";
import { supabase } from "@/integrations/supabase/client";
import { AppShell } from "@/components/AppShell";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { toast } from "sonner";
import { formatDistanceToNow } from "date-fns";
import { LogOut } from "lucide-react";

export const Route = createFileRoute("/vendor/")({ component: VendorHome });

function VendorHome() {
  const { session, loading } = useRequireAuth();
  const nav = useNavigate();
  const [vendor, setVendor] = useState<any>(null);
  const [requestCount, setRequestCount] = useState(0);
  const [products, setProducts] = useState<any[]>([]);
  const timer = useRef<number | null>(null);

  async function refresh(userId: string) {
    const { data: v } = await supabase.from("vendors").select("*").eq("user_id", userId).maybeSingle();
    if (!v) { nav({ to: "/onboarding/vendor" }); return; }
    setVendor(v);
    const { data: inv } = await supabase.from("inventory").select("*").eq("vendor_id", v.id).order("updated_at", { ascending: false });
    setProducts(inv ?? []);
    const { count } = await supabase.from("customer_requests").select("id", { count: "exact", head: true })
      .eq("vendor_id", v.id).eq("status", "pending");
    setRequestCount(count ?? 0);
  }

  useEffect(() => { if (session) refresh(session.user.id); }, [session]);

  // Live location updates every 60s while live
  useEffect(() => {
    if (!vendor?.is_live) { if (timer.current) window.clearInterval(timer.current); return; }
    const tick = () => {
      if (!navigator.geolocation) return;
      navigator.geolocation.getCurrentPosition(async (p) => {
        await supabase.from("vendors").update({
          lat: p.coords.latitude, lng: p.coords.longitude, location_updated_at: new Date().toISOString(),
        }).eq("id", vendor.id);
      });
    };
    tick();
    timer.current = window.setInterval(tick, 60_000);
    return () => { if (timer.current) window.clearInterval(timer.current); };
  }, [vendor?.is_live, vendor?.id]);

  async function toggleLive(on: boolean) {
    if (!vendor) return;
    if (on && !navigator.geolocation) { toast.error("Location not available on this device"); return; }
    if (on) {
      navigator.geolocation.getCurrentPosition(async (p) => {
        const { error } = await supabase.from("vendors").update({
          is_live: true, lat: p.coords.latitude, lng: p.coords.longitude,
          location_updated_at: new Date().toISOString(),
        }).eq("id", vendor.id);
        if (error) toast.error(error.message); else { toast.success("You are live"); refresh(session!.user.id); }
      }, () => toast.error("Location permission required"));
    } else {
      await supabase.from("vendors").update({ is_live: false }).eq("id", vendor.id);
      refresh(session!.user.id);
    }
  }

  if (loading || !session || !vendor) return null;

  const live = vendor.is_live && vendor.location_updated_at && new Date(vendor.location_updated_at) > new Date(Date.now() - 15*60*1000);
  const invAge = products[0] ? formatDistanceToNow(new Date(products[0].updated_at), { addSuffix: false }) : "—";

  return (
    <AppShell role="vendor" title={vendor.cart_name} right={
      <Button variant="ghost" size="icon" onClick={()=>supabase.auth.signOut()}><LogOut className="h-4 w-4"/></Button>
    }>
      <section className="rounded-lg border bg-card p-5">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-xs uppercase tracking-wide text-muted-foreground">Today's status</p>
            <div className="mt-1 flex items-center gap-2">
              <span className={`h-2.5 w-2.5 rounded-full ${live ? "bg-success" : "bg-muted-foreground/40"}`} />
              <span className="text-lg font-semibold">{live ? "Live" : "Offline"}</span>
            </div>
            <p className="text-xs text-muted-foreground mt-2">
              Inventory updated {invAge}{products[0] ? " ago" : ""}
            </p>
          </div>
          <Switch checked={!!vendor.is_live} onCheckedChange={toggleLive} />
        </div>
        {!live && (
          <p className="mt-3 text-xs text-warning-foreground bg-warning/15 rounded p-2">
            Turn on live to start sharing your cart's location. Customers won't see you while offline.
          </p>
        )}
      </section>

      <section className="mt-5 rounded-lg border bg-card p-5">
        <p className="text-xs uppercase tracking-wide text-muted-foreground">Today's requests</p>
        <p className="mt-1 text-3xl font-semibold tabular-nums">{requestCount}</p>
        <p className="text-xs text-muted-foreground">Pending customer intents in the last 30 minutes.</p>
      </section>

      <section className="mt-5">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-sm font-semibold text-muted-foreground">Products</h2>
          <Button size="sm" variant="ghost" onClick={()=>nav({to:"/vendor/inventory"})}>Manage</Button>
        </div>
        {products.length === 0 ? (
          <div className="rounded-lg border bg-card p-5 text-sm text-muted-foreground text-center">
            No products yet. Add what's on your cart today.
          </div>
        ) : (
          <ul className="rounded-lg border bg-card divide-y">
            {products.slice(0,8).map(p => (
              <li key={p.id} className="px-4 py-3 flex justify-between text-sm">
                <span className="font-medium">{p.product_name}</span>
                <span className="text-muted-foreground tabular-nums">
                  {Number(p.quantity)}{p.unit} · ₹{Number(p.price).toFixed(0)}/{p.unit}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="mt-5 rounded-lg border bg-card p-5">
        <p className="text-xs uppercase tracking-wide text-muted-foreground">Reliability</p>
        <p className="mt-1 text-3xl font-semibold tabular-nums">{vendor.reliability_score}<span className="text-base text-muted-foreground"> / 100</span></p>
        <p className="text-xs text-muted-foreground mt-1">Keep your stock fresh and stay live during peak hours to improve.</p>
      </section>
    </AppShell>
  );
}
