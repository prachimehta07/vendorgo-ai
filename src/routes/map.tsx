import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useRequireAuth } from "@/lib/auth";
import { supabase } from "@/integrations/supabase/client";
import { AppShell } from "@/components/AppShell";
import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import L from "leaflet";
import { useGeolocation, haversineMeters } from "@/lib/geo";
import { Button } from "@/components/ui/button";
import { Link } from "@tanstack/react-router";

export const Route = createFileRoute("/map")({ component: MapView });

const vendorIcon = L.divIcon({
  className: "",
  html: `<div style="background:#2E7D32;color:white;width:28px;height:28px;border-radius:50%;display:grid;place-items:center;font-weight:700;font-size:12px;box-shadow:0 2px 6px rgba(0,0,0,.25);border:2px solid white;">V</div>`,
  iconSize: [28, 28], iconAnchor: [14, 14],
});
const meIcon = L.divIcon({
  className: "",
  html: `<div style="background:#1A1A1A;width:14px;height:14px;border-radius:50%;border:3px solid white;box-shadow:0 0 0 2px rgba(0,0,0,.25);"></div>`,
  iconSize: [14, 14], iconAnchor: [7, 7],
});

function Recenter({ pos }: { pos: [number, number] | null }) {
  const map = useMap();
  useEffect(() => { if (pos) map.setView(pos, 14); }, [pos, map]);
  return null;
}

function MapView() {
  const { session, loading } = useRequireAuth();
  const [vendors, setVendors] = useState<any[]>([]);
  const [pos, setPos] = useState<[number, number] | null>(null);
  const [selected, setSelected] = useState<any | null>(null);
  const getLoc = useGeolocation();

  useEffect(() => {
    if (!session) return;
    (async () => {
      const c = await getLoc();
      if (c) setPos([c.lat, c.lng]);
      const { data } = await supabase.from("vendors")
        .select("id,cart_name,reliability_score,lat,lng,location_updated_at,inventory(product_name,price,unit)")
        .not("lat", "is", null);
      setVendors(data ?? []);
    })();
  }, [session]);

  if (loading || !session) return null;
  const fallback: [number, number] = pos ?? [23.0225, 72.5714]; // Ahmedabad fallback

  return (
    <AppShell role="customer" title="Map">
      <div className="-mx-4 -mt-4 h-[calc(100vh-200px)] relative">
        <MapContainer center={fallback} zoom={13} className="h-full w-full" zoomControl={false}>
          <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            attribution='© OpenStreetMap contributors' />
          <Recenter pos={pos} />
          {pos && <Marker position={pos} icon={meIcon} />}
          {vendors.map(v => (
            <Marker key={v.id} position={[v.lat, v.lng]} icon={vendorIcon}
              eventHandlers={{ click: () => setSelected(v) }}>
              <Popup>{v.cart_name}</Popup>
            </Marker>
          ))}
        </MapContainer>

        {selected && (
          <div className="absolute left-0 right-0 bottom-0 bg-card border-t rounded-t-xl p-4 shadow-lg">
            <div className="flex justify-between items-start">
              <div>
                <h3 className="font-semibold">{selected.cart_name}</h3>
                <p className="text-xs text-muted-foreground mt-0.5">
                  {pos ? `${Math.round(haversineMeters({lat:pos[0],lng:pos[1]},{lat:selected.lat,lng:selected.lng}))}m away · ` : ""}
                  Open now · {selected.reliability_score}% reliable
                </p>
              </div>
              <button onClick={()=>setSelected(null)} className="text-muted-foreground text-sm">Close</button>
            </div>
            {selected.inventory?.length > 0 && (
              <div className="mt-3 text-sm">
                <p className="text-xs text-muted-foreground uppercase tracking-wide mb-1">Today's stock</p>
                <p>{selected.inventory.slice(0,5).map((i:any)=>i.product_name).join(" · ")}</p>
              </div>
            )}
            <div className="mt-4 flex gap-2">
              <Link to="/vendor/$id" params={{id:selected.id}} className="flex-1">
                <Button variant="outline" size="sm" className="w-full">View stock</Button>
              </Link>
            </div>
          </div>
        )}
      </div>
    </AppShell>
  );
}
