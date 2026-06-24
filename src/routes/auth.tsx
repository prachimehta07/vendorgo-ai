import { createFileRoute, useNavigate, useSearch } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { z } from "zod";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { useSession } from "@/lib/auth";

const search = z.object({ mode: z.enum(["customer", "vendor"]).optional() });

export const Route = createFileRoute("/auth")({
  validateSearch: search,
  component: AuthPage,
});

function AuthPage() {
  const { mode } = useSearch({ from: "/auth" });
  const nav = useNavigate();
  const { session } = useSession();
  const [tab, setTab] = useState<"signin" | "signup">("signup");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (session) {
      if (mode === "vendor") nav({ to: "/onboarding/vendor" });
      else nav({ to: "/home" });
    }
  }, [session, mode, nav]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      if (tab === "signup") {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            // No emailRedirectTo — we handle it ourselves
            data: { display_name: name || email.split("@")[0] },
          },
        });
        if (error) throw error;
        // If email confirmation is disabled in Supabase, session is returned immediately
        if (data.session) {
          toast.success("Account created — welcome!");
        } else {
          // Email confirmation is ON in Supabase dashboard — guide user
          toast.success("Account created! Check your email to confirm, then sign in.");
          setTab("signin");
        }
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) {
          if (error.message.toLowerCase().includes("email not confirmed")) {
            toast.error("Please confirm your email first. Check your inbox (and spam folder).");
          } else if (error.message.toLowerCase().includes("invalid login credentials")) {
            toast.error("Wrong email or password.");
          } else {
            throw error;
          }
          return;
        }
      }
    } catch (e: any) {
      toast.error(e.message ?? "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  // Quick demo sign-in for testing
  async function demoSignIn(role: "customer" | "vendor") {
    setLoading(true);
    const email = `demo-${role}@vendorgo.app`;
    const password = "demo1234";
    try {
      // Try sign in first
      const { error: signInErr } = await supabase.auth.signInWithPassword({ email, password });
      if (!signInErr) return; // success

      // If no account yet, create it
      const { data, error: signUpErr } = await supabase.auth.signUp({
        email, password,
        options: { data: { display_name: role === "vendor" ? "Demo Vendor" : "Demo Customer" } },
      });
      if (signUpErr) throw signUpErr;
      if (!data.session) {
        toast.error("Demo sign-in needs email confirmation disabled in Supabase. See SETUP.md.");
      }
    } catch (e: any) {
      toast.error(e.message ?? "Demo sign-in failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-background grid place-items-center px-4">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <div className="h-10 w-10 mx-auto rounded-md bg-primary text-primary-foreground grid place-items-center font-bold">V</div>
          <h1 className="mt-4 text-xl font-semibold">
            {mode === "vendor" ? "Sell on VendorGo" : "Welcome to VendorGo"}
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            {tab === "signup" ? "Create your account" : "Sign in to continue"}
          </p>
        </div>

        {/* Demo quick access */}
        <div className="mb-5 rounded-lg border bg-accent/30 p-3">
          <p className="text-xs font-medium text-muted-foreground mb-2">Quick demo access</p>
          <div className="flex gap-2">
            <Button size="sm" variant="outline" className="flex-1 text-xs" disabled={loading}
              onClick={() => demoSignIn("customer")}>
              Customer demo
            </Button>
            <Button size="sm" variant="outline" className="flex-1 text-xs" disabled={loading}
              onClick={() => demoSignIn("vendor")}>
              Vendor demo
            </Button>
          </div>
        </div>

        <div className="flex gap-1 p-1 bg-muted rounded-lg mb-5">
          {(["signup", "signin"] as const).map(t => (
            <button key={t} onClick={() => setTab(t)}
              className={`flex-1 text-sm py-1.5 rounded-md font-medium ${tab === t ? "bg-card shadow-sm" : "text-muted-foreground"}`}>
              {t === "signup" ? "Sign up" : "Sign in"}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          {tab === "signup" && (
            <div>
              <Label htmlFor="name">Name</Label>
              <Input id="name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name" />
            </div>
          )}
          <div>
            <Label htmlFor="email">Email</Label>
            <Input id="email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@email.com" />
          </div>
          <div>
            <Label htmlFor="pw">Password</Label>
            <Input id="pw" type="password" required minLength={6} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Min 6 characters" />
          </div>
          <Button type="submit" disabled={loading} className="w-full mt-2">
            {loading ? "Please wait…" : tab === "signup" ? "Create account" : "Sign in"}
          </Button>
        </form>

        <p className="text-xs text-muted-foreground text-center mt-6">
          By continuing you agree to keep your cart info accurate so customers aren't misled.
        </p>
      </div>
    </div>
  );
}
