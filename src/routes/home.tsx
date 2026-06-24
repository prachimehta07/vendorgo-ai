import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { useRequireAuth } from "@/lib/auth";
import { supabase } from "@/integrations/supabase/client";
import { AppShell } from "@/components/AppShell";
import { VendorCard, type VendorWithInv } from "@/components/VendorCard";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Search, MapPin, LogOut } from "lucide-react";
import { haversineMeters, useGeolocation } from "@/lib/geo";

export const Route = createFileRoute("/home")({ component: Home });

function Home() {
  const { session, loading } = useRequireAuth();
  const [vendors, setVendors] = useState<VendorWithInv[]>([]);
  const [coords, setCoords] = useState<{lat:number;lng:number} | null>(null);
  const [q, setQ] = useState("");
  const [name, setName] = useState("");
  const getLoc = useGeolocation();

  useEffect(() => { if (!session) return;
    supabase.from("profiles").select("display_name").eq("id", session.user.id).maybeSingle()
      .then(({data})=> setName(data?.display_name ?? ""));
  }, [session]);

  useEffect(() => {
    if (!session) return;
    (async () => {
      const c = await getLoc();
      if (c) setCoords(c);
      const { data } = await supabase.from("vendors")
        .select("id,cart_name,vendor_name,city,reliability_score,lat,lng,location_updated_at,inventory(product_name,price,unit,quantity,updated_at)")
        .order("location_updated_at", { ascending: false });
      setVendors((data ?? []) as any);
    })();
  }, [session]);

  const list = useMemo(() => {
    const filtered = q.trim()
      ? vendors.filter(v =>
          v.cart_name.toLowerCase().includes(q.toLowerCase()) ||
          v.inventory.some(i => i.product_name.toLowerCase().includes(q.toLowerCase()))
        )
      : vendors;
    return filtered.map(v => ({
      ...v,
      distance_m: coords && v.lat && v.lng ? haversineMeters(coords, { lat: v.lat, lng: v.lng }) : undefined,
    })).sort((a,b) => (a.distance_m ?? Infinity) - (b.distance_m ?? Infinity));
  }, [vendors, q, coords]);

  if (loading || !session) return null;

  const hour = new Date().getHours();
  const greet = hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";

  return (
    <AppShell role="customer" right={
      <Button variant="ghost" size="icon" onClick={()=>supabase.auth.signOut()}><LogOut className="h-4 w-4"/></Button>
    }>
      <div className="mb-5">
        <h1 className="text-xl font-semibold tracking-tight">
          {greet}{name ? `, ${name.split(" ")[0]}` : ""}
        </h1>
        <p className="text-sm text-muted-foreground">Fresh vegetables near you today</p>
      </div>

      <div className="relative mb-5">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          value={q} onChange={e=>setQ(e.target.value)}
          placeholder="Search tomato, mango, vendor name…"
          className="pl-9 h-11 bg-card"
        />
      </div>

      {!coords && (
        <div className="mb-4 rounded-lg border bg-card p-3 flex items-center justify-between">
          <div className="text-sm">
            <p className="font-medium">Share your location</p>
            <p className="text-xs text-muted-foreground">To see vendors nearest to you.</p>
          </div>
          <Button size="sm" variant="outline" className="gap-1" onClick={async()=>{ const c=await getLoc(); if(c) setCoords(c); }}>
            <MapPin className="h-3.5 w-3.5"/> Allow
          </Button>
        </div>
      )}

      <h2 className="text-sm font-semibold text-muted-foreground mb-3">Nearby Vendors</h2>

      {list.length === 0 ? (
        <div className="rounded-lg border bg-card p-6 text-center text-sm text-muted-foreground">
          No active vendors nearby.<br/>Try increasing search radius or check back later.
        </div>
      ) : (
        <div className="space-y-3">
          {list.map(v => <VendorCard key={v.id} v={v} />)}
        </div>
      )}
    </AppShell>
  );
}
