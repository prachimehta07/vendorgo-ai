import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useRequireAuth } from "@/lib/auth";
import { supabase } from "@/integrations/supabase/client";
import { AppShell } from "@/components/AppShell";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { formatDistanceToNow } from "date-fns";
import { ChevronLeft } from "lucide-react";

export const Route = createFileRoute("/vendor/$id")({ component: VendorDetail });

function VendorDetail() {
  const { id } = Route.useParams();
  const { session, loading } = useRequireAuth();
  const [vendor, setVendor] = useState<any>(null);
  const [inv, setInv] = useState<any[]>([]);
  const [selected, setSelected] = useState<string | null>(null);
  const [qty, setQty] = useState("1");

  useEffect(() => {
    supabase.from("vendors").select("*,inventory(*)").eq("id", id).maybeSingle()
      .then(({ data }) => { setVendor(data); setInv((data as any)?.inventory ?? []); });
  }, [id]);

  async function notify() {
    if (!session || !selected) return;
    const item = inv.find(i => i.id === selected);
    if (!item) return;
    const { error } = await supabase.from("customer_requests").insert({
      customer_id: session.user.id, vendor_id: id,
      product_name: item.product_name, quantity: Number(qty), unit: item.unit,
    });
    if (error) toast.error(error.message);
    else { toast.success("Vendor notified. Request expires in 30 minutes."); setSelected(null); }
  }

  if (loading || !session || !vendor) return null;

  return (
    <AppShell role="customer" title={vendor.cart_name} right={
      <Link to="/home"><Button variant="ghost" size="icon"><ChevronLeft className="h-4 w-4"/></Button></Link>
    }>
      <div className="rounded-lg border bg-card p-4">
        <h1 className="text-lg font-semibold">{vendor.cart_name}</h1>
        <p className="text-sm text-muted-foreground">
          {vendor.city ?? ""} · {vendor.reliability_score}% reliable
        </p>
      </div>

      <h2 className="text-sm font-semibold text-muted-foreground mt-5 mb-2">Today's stock</h2>
      <div className="space-y-2">
        {inv.length === 0 && (
          <div className="rounded-lg border bg-card p-5 text-sm text-muted-foreground text-center">
            No stock listed yet.
          </div>
        )}
        {inv.map(i => {
          const age = formatDistanceToNow(new Date(i.updated_at), { addSuffix: false });
          return (
            <button key={i.id} onClick={()=>setSelected(i.id)}
              className={`w-full text-left rounded-lg border bg-card p-3 ${selected===i.id?"ring-2 ring-primary":""}`}>
              <div className="flex justify-between">
                <span className="font-medium">{i.product_name}</span>
                <span className="text-muted-foreground tabular-nums">₹{Number(i.price).toFixed(0)}/{i.unit}</span>
              </div>
              <p className="text-xs text-muted-foreground mt-0.5">Available: {Number(i.quantity)}{i.unit} · updated {age} ago</p>
            </button>
          );
        })}
      </div>

      {selected && (
        <div className="fixed bottom-16 inset-x-0 z-30 bg-card border-t p-4">
          <div className="max-w-screen-sm mx-auto flex items-center gap-3">
            <input type="number" min={1} value={qty} onChange={e=>setQty(e.target.value)}
              className="w-20 h-10 rounded-md border bg-background px-2 text-sm" />
            <span className="text-sm text-muted-foreground">{inv.find(i=>i.id===selected)?.unit}</span>
            <Button className="flex-1" onClick={notify}>Notify vendor</Button>
          </div>
        </div>
      )}
    </AppShell>
  );
}
