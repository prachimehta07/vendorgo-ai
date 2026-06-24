import { Link, useLocation } from "@tanstack/react-router";
import { Home, Map, Store, Sparkles, Package } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

type NavItem = { to: string; label: string; icon: typeof Home };

const customerNav: NavItem[] = [
  { to: "/home", label: "Home", icon: Home },
  { to: "/map", label: "Map", icon: Map },
];

const vendorNav: NavItem[] = [
  { to: "/vendor", label: "Today", icon: Store },
  { to: "/vendor/inventory", label: "Stock", icon: Package },
  { to: "/vendor/insights", label: "Insights", icon: Sparkles },
];

export function AppShell({
  children,
  role,
  title,
  right,
}: {
  children: ReactNode;
  role: "customer" | "vendor";
  title?: string;
  right?: ReactNode;
}) {
  const loc = useLocation();
  const nav = role === "vendor" ? vendorNav : customerNav;

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <header className="sticky top-0 z-30 bg-background/95 backdrop-blur border-b">
        <div className="max-w-screen-sm mx-auto px-4 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="h-7 w-7 rounded-md bg-primary text-primary-foreground grid place-items-center font-bold text-sm">V</div>
            <span className="font-semibold tracking-tight">{title ?? "VendorGo"}</span>
          </div>
          {right}
        </div>
      </header>

      <main className="flex-1 max-w-screen-sm w-full mx-auto px-4 pt-4 pb-24">
        {children}
      </main>

      <nav className="fixed bottom-0 inset-x-0 z-30 border-t bg-card">
        <div className="max-w-screen-sm mx-auto grid grid-cols-2 sm:grid-cols-3" style={{ gridTemplateColumns: `repeat(${nav.length}, minmax(0,1fr))` }}>
          {nav.map((n) => {
            const active = loc.pathname === n.to || (n.to !== "/" && loc.pathname.startsWith(n.to));
            const Icon = n.icon;
            return (
              <Link
                key={n.to}
                to={n.to}
                className={cn(
                  "flex flex-col items-center justify-center gap-1 py-2.5 text-xs font-medium",
                  active ? "text-primary" : "text-muted-foreground"
                )}
              >
                <Icon className="h-5 w-5" strokeWidth={active ? 2.2 : 1.8} />
                {n.label}
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
