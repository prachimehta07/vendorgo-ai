import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useRequireAuth } from "@/lib/auth";
import { getStockInsights } from "@/lib/ai";
import { supabase } from "@/integrations/supabase/client";
import { AppShell } from "@/components/AppShell";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";

export const Route = createFileRoute("/vendor/insights")({ component: Insights });

function Insights() {
  const { session, loading } = useRequireAuth();
  const [city, setCity] = useState("Ahmedabad");
  const [stock, setStock] = useState("");
  const [result, setResult] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!session) return;
    supabase.from("vendors").select("city").eq("user_id", session.user.id).maybeSingle()
      .then(({ data }) => { if (data?.city) setCity(data.city); });
  }, [session]);

  async function run(mode: "season" | "waste") {
    setBusy(true);
    setResult("");
    try {
      const month = new Date().toLocaleString("en-IN", { month: "long" });
      const text = await getStockInsights({
        city,
        month,
        unsoldStock: mode === "waste" ? stock : undefined,
      });
      setResult(text);
    } catch (e: any) {
      toast.error(e.message);
    } finally {
      setBusy(false);
    }
  }

  if (loading || !session) return null;

  return (
    <AppShell role="vendor" title="Insights">
      <section className="rounded-lg border bg-card p-5">
        <h2 className="font-semibold">Seasonal recommendations</h2>
        <p className="text-sm text-muted-foreground mt-1">
          Which produce is likely to sell well in {city} this week.
        </p>
        <Button onClick={() => run("season")} disabled={busy} className="mt-4">
          {busy ? "Thinking…" : "Get this week's outlook"}
        </Button>
      </section>

      <section className="mt-5 rounded-lg border bg-card p-5">
        <h2 className="font-semibold">Reduce food waste</h2>
        <p className="text-sm text-muted-foreground mt-1">
          Got unsold stock? Get a practical action plan.
        </p>
        <Textarea
          value={stock}
          onChange={e => setStock(e.target.value)}
          placeholder="e.g. 10kg tomato, 5kg cucumber"
          className="mt-3 bg-background"
        />
        <Button onClick={() => run("waste")} disabled={busy || !stock.trim()} variant="outline" className="mt-3">
          {busy ? "Thinking…" : "Suggest actions"}
        </Button>
      </section>

      {result && (
        <section className="mt-5 rounded-lg border bg-card p-5">
          <p className="text-xs uppercase tracking-wide text-muted-foreground mb-2">Recommendation</p>
          <pre className="whitespace-pre-wrap font-sans text-sm leading-relaxed">{result}</pre>
        </section>
      )}
    </AppShell>
  );
}
