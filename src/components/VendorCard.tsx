import { formatDistanceToNow } from "date-fns";
import { Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";

export type VendorWithInv = {
  id: string;
  cart_name: string;
  vendor_name: string;
  city: string | null;
  reliability_score: number;
  lat: number | null;
  lng: number | null;
  location_updated_at: string | null;
  inventory: { product_name: string; price: number; unit: string; quantity: number; updated_at: string }[];
  distance_m?: number;
};

export function VendorCard({ v }: { v: VendorWithInv }) {
  const updated = v.location_updated_at
    ? formatDistanceToNow(new Date(v.location_updated_at), { addSuffix: false })
    : "—";
  const top = v.inventory.slice(0, 3);
  return (
    <article className="rounded-lg border bg-card p-4">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="font-semibold truncate">{v.cart_name}</h3>
          <p className="text-xs text-muted-foreground mt-0.5">
            {typeof v.distance_m === "number" ? `${formatDistance(v.distance_m)} · ` : ""}
            Updated {updated} ago
          </p>
        </div>
        <span className="text-xs font-semibold text-primary whitespace-nowrap">
          {v.reliability_score}% reliable
        </span>
      </div>

      {top.length > 0 && (
        <ul className="mt-3 space-y-1">
          {top.map(i => (
            <li key={i.product_name} className="flex justify-between text-sm">
              <span className="text-foreground">{i.product_name}</span>
              <span className="text-muted-foreground tabular-nums">
                ₹{Number(i.price).toFixed(0)}/{i.unit}
              </span>
            </li>
          ))}
        </ul>
      )}

      <div className="mt-4 flex gap-2">
        <Link to="/vendor/$id" params={{ id: v.id }} className="flex-1">
          <Button variant="outline" size="sm" className="w-full">View inventory</Button>
        </Link>
      </div>
    </article>
  );
}

function formatDistance(m: number) {
  if (m < 1000) return `${Math.round(m)}m away`;
  return `${(m/1000).toFixed(1)}km away`;
}
