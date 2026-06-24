import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useRequireAuth } from "@/lib/auth";
import { supabase } from "@/integrations/supabase/client";
import { AppShell } from "@/components/AppShell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { formatDistanceToNow } from "date-fns";
import { Trash2, Plus } from "lucide-react";

export const Route = createFileRoute("/vendor/inventory")({ component: Inventory });

function Inventory() {
  const { session, loading } = useRequireAuth();
  const [vendor, setVendor] = useState<any>(null);
  const [items, setItems] = useState<any[]>([]);
  const [name, setName] = useState("");
  const [qty, setQty] = useState("");
  const [price, setPrice] = useState("");
  const [unit, setUnit] = useState("kg");

  async function load(uid: string) {
    const { data: v } = await supabase.from("vendors").select("*").eq("user_id", uid).maybeSingle();
    setVendor(v);
    if (v) {
      const { data } = await supabase.from("inventory").select("*").eq("vendor_id", v.id).order("updated_at", { ascending: false });
      setItems(data ?? []);
    }
  }
  useEffect(() => { if (session) load(session.user.id); }, [session]);

  async function add(e: React.FormEvent) {
    e.preventDefault();
    if (!vendor) return;
    const { error } = await supabase.from("inventory").insert({
      vendor_id: vendor.id, product_name: name, quantity: Number(qty), price: Number(price), unit,
    });
    if (error) return toast.error(error.message);
    setName(""); setQty(""); setPrice(""); load(session!.user.id);
  }

  async function remove(id: string) {
    await supabase.from("inventory").delete().eq("id", id);
    load(session!.user.id);
  }

  async function refresh(id: string) {
    await supabase.from("inventory").update({ updated_at: new Date().toISOString() }).eq("id", id);
    load(session!.user.id);
  }

  if (loading || !session || !vendor) return null;

  return (
    <AppShell role="vendor" title="Inventory">
      <form onSubmit={add} className="rounded-lg border bg-card p-4 space-y-3">
        <p className="text-sm font-semibold">Add product</p>
        <div className="grid grid-cols-3 gap-2">
          <div className="col-span-3">
            <Label htmlFor="n" className="text-xs">Product</Label>
            <Input id="n" required value={name} onChange={e=>setName(e.target.value)} placeholder="Tomato"/>
          </div>
          <div>
            <Label htmlFor="q" className="text-xs">Qty</Label>
            <Input id="q" required type="number" step="0.1" value={qty} onChange={e=>setQty(e.target.value)} placeholder="20"/>
          </div>
          <div>
            <Label htmlFor="u" className="text-xs">Unit</Label>
            <select id="u" value={unit} onChange={e=>setUnit(e.target.value)}
              className="w-full h-9 rounded-md border bg-background px-2 text-sm">
              <option value="kg">kg</option><option value="g">g</option>
              <option value="pcs">pcs</option><option value="bunch">bunch</option>
            </select>
          </div>
          <div>
            <Label htmlFor="p" className="text-xs">Price ₹</Label>
            <Input id="p" required type="number" step="1" value={price} onChange={e=>setPrice(e.target.value)} placeholder="30"/>
          </div>
        </div>
        <Button type="submit" className="w-full gap-1"><Plus className="h-4 w-4"/> Add</Button>
      </form>

      <div className="mt-5 space-y-2">
        {items.length === 0 ? (
          <div className="rounded-lg border bg-card p-6 text-sm text-muted-foreground text-center">
            No products yet.
          </div>
        ) : items.map(p => {
          const age = formatDistanceToNow(new Date(p.updated_at), { addSuffix: false });
          const stale = new Date(p.updated_at) < new Date(Date.now() - 20*60*60*1000);
          return (
            <div key={p.id} className="rounded-lg border bg-card p-3 flex items-center justify-between">
              <div className="min-w-0">
                <p className="font-medium">{p.product_name}</p>
                <p className="text-xs text-muted-foreground">
                  ₹{Number(p.price).toFixed(0)}/{p.unit} · {Number(p.quantity)}{p.unit} · updated {age} ago
                  {stale && <span className="ml-1 text-warning">· stale</span>}
                </p>
              </div>
              <div className="flex gap-1">
                <Button size="sm" variant="ghost" onClick={()=>refresh(p.id)}>Refresh</Button>
                <Button size="icon" variant="ghost" onClick={()=>remove(p.id)}><Trash2 className="h-4 w-4 text-destructive"/></Button>
              </div>
            </div>
          );
        })}
      </div>
    </AppShell>
  );
}
