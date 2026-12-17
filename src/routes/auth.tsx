import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { BrandLockup } from "@/components/logo";
import { useAccounts } from "@/lib/accounts";
import { usePrefs } from "@/lib/prefs";
import { cn } from "@/lib/cn";

export const Route = createFileRoute("/auth")({
  component: AuthScreen,
});

type Mode = "signin" | "signup";

function AuthScreen() {
  const navigate = useNavigate();
  const setProfile = usePrefs((s) => s.setProfile);
  const signIn = useAccounts((s) => s.signIn);
  const signUp = useAccounts((s) => s.signUp);
  const [mode, setMode] = useState<Mode>("signin");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      const result =
        mode === "signup" ? await signUp(name, email, password) : await signIn(email, password);
      if (!result.ok) {
        setError(result.error ?? "Something went wrong.");
        return;
      }
      setProfile((mode === "signup" ? name : email.split("@")[0]).trim(), email.trim());
      void navigate({ to: "/home" });
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="relative flex min-h-screen items-center justify-center bg-background px-5 py-10 text-foreground">
      <div className="aurora pointer-events-none absolute inset-0" />
      <div className="field-grid pointer-events-none absolute inset-0 opacity-40" />
      <div className="relative w-full max-w-md">
        <div className="mb-6 flex flex-col items-center">
          <BrandLockup className="w-36" />
        </div>

        <form onSubmit={submit} className="glass relative rounded-2xl p-6">
          {/* Mode switch */}
          <div className="mb-5 grid grid-cols-2 gap-1 rounded-full border border-border bg-background/60 p-1">
            {(["signin", "signup"] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => {
                  setMode(m);
                  setError(null);
                }}
                className={cn(
                  "press min-h-9 rounded-full text-sm font-semibold transition-colors",
                  mode === m ? "bg-primary text-primary-foreground" : "text-muted-foreground",
                )}
              >
                {m === "signin" ? "Sign in" : "Create account"}
              </button>
            ))}
          </div>

          <h1 className="font-display text-2xl font-semibold">
            {mode === "signin" ? "Welcome back" : "Join ODD-Vantage"}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {mode === "signin"
              ? "Sign in to your research desk."
              : "One account per device stores your board, follows and picks."}
          </p>

          {mode === "signup" && (
            <label className="mt-5 block text-xs uppercase tracking-wider text-muted-foreground">
              Name
              <input
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                autoComplete="name"
                className="mt-1 min-h-11 w-full rounded-xl border border-border bg-background px-3 text-sm text-foreground outline-none focus:border-primary/50"
              />
            </label>
          )}
          <label className="mt-3 block text-xs uppercase tracking-wider text-muted-foreground">
            Email
            <input
              required
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
              className="mt-1 min-h-11 w-full rounded-xl border border-border bg-background px-3 text-sm text-foreground outline-none focus:border-primary/50"
            />
          </label>
          <label className="mt-3 block text-xs uppercase tracking-wider text-muted-foreground">
            Password
            <input
              required
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete={mode === "signup" ? "new-password" : "current-password"}
              minLength={6}
              className="mt-1 min-h-11 w-full rounded-xl border border-border bg-background px-3 text-sm text-foreground outline-none focus:border-primary/50"
            />
          </label>

          {error && <p className="mt-3 text-sm text-negative">{error}</p>}

          <button
            type="submit"
            disabled={busy}
            className="press mt-5 min-h-11 w-full rounded-full bg-primary font-semibold text-primary-foreground disabled:opacity-50"
          >
            {busy ? "…" : mode === "signin" ? "Sign in" : "Create account"}
          </button>

          <div className="mt-4 flex items-center justify-between text-sm text-muted-foreground">
            <Link to="/landing" className="hover:text-foreground">
              Back
            </Link>
            <Link to="/admin" className="hover:text-foreground">
              Admin login →
            </Link>
          </div>
        </form>
      </div>
    </main>
  );
}
