import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useEffect } from "react";
import { useSession, useRoles } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { MapPin, Sparkles, ShoppingBasket } from "lucide-react";

export const Route = createFileRoute("/")({
  component: Landing,
});

function Landing() {
  const { session, loading } = useSession();
  const { roles, loading: rolesLoading } = useRoles(session?.user.id);
  const nav = useNavigate();

  useEffect(() => {
    if (loading || rolesLoading || !session) return;
    if (roles.includes("vendor")) nav({ to: "/vendor" });
    else nav({ to: "/home" });
  }, [session, roles, loading, rolesLoading, nav]);

  if (session) return null;

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b">
        <div className="max-w-screen-md mx-auto px-4 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="h-7 w-7 rounded-md bg-primary text-primary-foreground grid place-items-center font-bold text-sm">V</div>
            <span className="font-semibold">VendorGo</span>
          </div>
          <Link to="/auth"><Button variant="ghost" size="sm">Sign in</Button></Link>
        </div>
      </header>

      <section className="max-w-screen-md mx-auto px-4 pt-12 pb-16">
        <p className="text-sm font-medium text-primary">Fresh produce, near you, today</p>
        <h1 className="mt-3 text-3xl sm:text-5xl font-bold tracking-tight leading-tight">
          Live fruit and vegetable carts on a real map.
        </h1>
        <p className="mt-4 text-base text-muted-foreground max-w-xl">
          VendorGo connects neighbourhoods with nearby street vendors — real prices, real stock,
          updated today. Less guesswork. Less food waste.
        </p>

        <div className="mt-8 flex flex-wrap gap-3">
          <Link to="/auth" search={{ mode: "customer" } as never}>
            <Button size="lg" className="gap-2"><ShoppingBasket className="h-4 w-4" /> Find vendors near me</Button>
          </Link>
          <Link to="/auth" search={{ mode: "vendor" } as never}>
            <Button size="lg" variant="outline" className="gap-2">Start selling today</Button>
          </Link>
        </div>

        <div className="mt-12 grid sm:grid-cols-3 gap-4">
          <Feature icon={MapPin} title="See live carts" body="Only vendors who are live and updated today appear on the map." />
          <Feature icon={ShoppingBasket} title="Real stock, real prices" body="Tomato 20kg, ₹30/kg, updated 12 minutes ago. No surprises." />
          <Feature icon={Sparkles} title="Smart stocking" body="Seasonal demand suggestions help vendors stock the right things." />
        </div>
      </section>

      <footer className="border-t">
        <div className="max-w-screen-md mx-auto px-4 py-6 text-xs text-muted-foreground flex justify-between">
          <span>VendorGo · Sustainable street commerce</span>
          <span>© {new Date().getFullYear()}</span>
        </div>
      </footer>
    </div>
  );
}

function Feature({ icon: Icon, title, body }: { icon: typeof MapPin; title: string; body: string }) {
  return (
    <div className="rounded-lg border bg-card p-4">
      <Icon className="h-5 w-5 text-primary" />
      <h3 className="mt-2 font-semibold text-sm">{title}</h3>
      <p className="mt-1 text-sm text-muted-foreground leading-relaxed">{body}</p>
    </div>
  );
}
