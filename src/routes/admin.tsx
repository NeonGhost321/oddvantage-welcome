import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Database, LogOut, ShieldCheck, Trash2, UserPlus, KeyRound } from "lucide-react";
import { Shell } from "@/components/shell";
import { BrandLockup } from "@/components/logo";
import { DemoTag, Panel, Section, Stat } from "@/components/app-ui";
import { ADMIN_SOURCES, ADMIN_MODEL } from "@/lib/insights";
import { ADMIN_HINT, hashPassword, useAccounts, type Role } from "@/lib/accounts";

export const Route = createFileRoute("/admin")({
  component: Admin,
});

function AdminLogin() {
  const signInAsAdmin = useAccounts((s) => s.signInAsAdmin);
  const [email, setEmail] = useState(ADMIN_HINT.email);
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);

  return (
    <main className="relative flex min-h-screen items-center justify-center bg-background px-5 py-10 text-foreground">
      <div className="aurora pointer-events-none absolute inset-0" />
      <form
        className="glass relative w-full max-w-md rounded-2xl p-6"
        onSubmit={async (e) => {
          e.preventDefault();
          setError(null);
          const result = await signInAsAdmin(email, password);
          if (!result.ok) setError(result.error ?? "Could not sign in.");
        }}
      >
        <BrandLockup className="w-32" />
        <span className="mt-4 inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-3 py-1 font-mono text-[0.62rem] uppercase tracking-[0.22em] text-primary">
          <ShieldCheck className="size-3.5" /> Admin access
        </span>
        <h1 className="mt-3 font-display text-2xl font-semibold">Administrator login</h1>
        <p className="mt-1 text-sm text-muted-foreground">Full control over accounts and user details.</p>

        <label className="mt-5 block text-xs uppercase tracking-wider text-muted-foreground">
          Admin email
          <input
            required
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="mt-1 min-h-11 w-full rounded-xl border border-border bg-background px-3 text-sm text-foreground outline-none"
          />
        </label>
        <label className="mt-3 block text-xs uppercase tracking-wider text-muted-foreground">
          Password
          <input
            required
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="mt-1 min-h-11 w-full rounded-xl border border-border bg-background px-3 text-sm text-foreground outline-none"
          />
        </label>
        {error && <p className="mt-3 text-sm text-negative">{error}</p>}
        <button type="submit" className="press mt-5 min-h-11 w-full rounded-full bg-primary font-semibold text-primary-foreground">
          Enter admin
        </button>
        <div className="mt-4 rounded-lg border border-border bg-background/60 p-2.5 text-[0.7rem] text-muted-foreground">
          Default admin (change it after first login): <span className="font-mono">{ADMIN_HINT.email}</span> ·{" "}
          <span className="font-mono">{ADMIN_HINT.password}</span>
        </div>
        <Link to="/auth" className="mt-4 block text-center text-sm text-muted-foreground hover:text-foreground">
          ← Back to sign in
        </Link>
      </form>
    </main>
  );
}

function UserCard({ id }: { id: string }) {
  const user = useAccounts((s) => s.users.find((u) => u.id === id));
  const updateUser = useAccounts((s) => s.updateUser);
  const setPassword = useAccounts((s) => s.setPassword);
  const deleteUser = useAccounts((s) => s.deleteUser);
  const session = useAccounts((s) => s.session);
  const [newPassword, setNewPassword] = useState("");

  if (!user) return null;
  const isSelf = session?.userId === user.id;

  return (
    <Panel className="p-4">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="grid size-9 place-items-center rounded-full bg-primary/15 font-display text-sm font-bold text-primary">
            {user.name.slice(0, 1).toUpperCase()}
          </span>
          <div>
            <p className="text-sm font-semibold">
              {user.name} {isSelf && <span className="text-[0.62rem] text-muted-foreground">(you)</span>}
            </p>
            <p className="font-mono text-[0.62rem] text-muted-foreground">{user.email}</p>
          </div>
        </div>
        <span
          className={`rounded-full px-2 py-0.5 text-[0.6rem] font-bold uppercase tracking-wider ${
            user.role === "admin" ? "bg-primary/15 text-primary" : "bg-muted text-muted-foreground"
          }`}
        >
          {user.role}
        </span>
      </div>

      <div className="mt-3 grid grid-cols-2 gap-2 text-xs">
        <label className="text-muted-foreground">
          Name
          <input
            value={user.name}
            onChange={(e) => updateUser(id, { name: e.target.value })}
            className="mt-1 min-h-9 w-full rounded-lg border border-border bg-background px-2 text-foreground outline-none"
          />
        </label>
        <label className="text-muted-foreground">
          Email
          <input
            value={user.email}
            onChange={(e) => updateUser(id, { email: e.target.value })}
            className="mt-1 min-h-9 w-full rounded-lg border border-border bg-background px-2 text-foreground outline-none"
          />
        </label>
        <label className="text-muted-foreground">
          Role
          <select
            value={user.role}
            onChange={(e) => updateUser(id, { role: e.target.value as Role })}
            className="mt-1 min-h-9 w-full rounded-lg border border-border bg-background px-2 text-foreground outline-none"
          >
            <option value="user">user</option>
            <option value="admin">admin</option>
          </select>
        </label>
        <label className="text-muted-foreground">
          Sport
          <input
            value={user.sport ?? ""}
            onChange={(e) => updateUser(id, { sport: e.target.value })}
            className="mt-1 min-h-9 w-full rounded-lg border border-border bg-background px-2 text-foreground outline-none"
          />
        </label>
        <label className="text-muted-foreground">
          Club
          <input
            value={user.club ?? ""}
            onChange={(e) => updateUser(id, { club: e.target.value })}
            className="mt-1 min-h-9 w-full rounded-lg border border-border bg-background px-2 text-foreground outline-none"
          />
        </label>
        <label className="flex items-end gap-2 pb-1 text-muted-foreground">
          <input
            type="checkbox"
            checked={user.alerts}
            onChange={(e) => updateUser(id, { alerts: e.target.checked })}
            className="size-4 accent-[var(--color-primary)]"
          />
          Alerts
        </label>
      </div>

      <div className="mt-3 flex items-center gap-2">
        <input
          type="password"
          placeholder="New password"
          value={newPassword}
          onChange={(e) => setNewPassword(e.target.value)}
          className="min-h-9 flex-1 rounded-lg border border-border bg-background px-2 text-xs text-foreground outline-none"
        />
        <button
          type="button"
          disabled={newPassword.length < 6}
          onClick={() => {
            void setPassword(id, newPassword);
            setNewPassword("");
          }}
          className="press flex min-h-9 items-center gap-1 rounded-lg border border-border px-2 text-xs text-muted-foreground disabled:opacity-40"
        >
          <KeyRound className="size-3.5" /> Reset
        </button>
        <button
          type="button"
          disabled={isSelf}
          onClick={() => {
            if (window.confirm(`Delete ${user.name} (${user.email})? This cannot be undone.`)) deleteUser(id);
          }}
          className="press flex min-h-9 items-center gap-1 rounded-lg border border-negative/40 px-2 text-xs text-negative disabled:opacity-30"
        >
          <Trash2 className="size-3.5" /> Delete
        </button>
      </div>

      <p className="mt-2 font-mono text-[0.6rem] text-muted-foreground">
        joined {new Date(user.createdAt).toLocaleDateString()} · last seen{" "}
        {user.lastSeen ? new Date(user.lastSeen).toLocaleString() : "never"} · onboarded{" "}
        {user.onboarded ? "yes" : "no"}
      </p>
    </Panel>
  );
}

function Admin() {
  const session = useAccounts((s) => s.session);
  const users = useAccounts((s) => s.users);
  const signOut = useAccounts((s) => s.signOut);
  const signUp = useAccounts((s) => s.signUp);
  const [inviteName, setInviteName] = useState("");
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteError, setInviteError] = useState<string | null>(null);

  const stats = useMemo(
    () => ({
      total: users.length,
      admins: users.filter((u) => u.role === "admin").length,
      onboarded: users.filter((u) => u.onboarded).length,
      seen: users.filter((u) => u.lastSeen).length,
    }),
    [users],
  );

  if (session?.role !== "admin") return <AdminLogin />;

  return (
    <Shell title="Admin dashboard" subtitle="Accounts, provenance & model status">
      <div className="flex items-center justify-between">
        <DemoTag>Local account store</DemoTag>
        <button type="button" onClick={signOut} className="press flex items-center gap-1.5 rounded-full border border-border px-3 py-1.5 text-xs text-muted-foreground">
          <LogOut className="size-3.5" /> Sign out
        </button>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Stat label="Accounts" value={String(stats.total)} hint="on this device" tone="primary" />
        <Stat label="Admins" value={String(stats.admins)} hint="full access" tone="default" />
        <Stat label="Onboarded" value={String(stats.onboarded)} hint="finished setup" tone="default" />
        <Stat label="Ever signed in" value={String(stats.seen)} hint="active accounts" tone="default" />
      </div>

      <Section title="User accounts" hint="Edit any detail, reset passwords or delete accounts.">
        <Panel className="mb-3 p-4">
          <p className="flex items-center gap-2 text-sm font-semibold">
            <UserPlus className="size-4 text-primary" /> Create account
          </p>
          <form
            className="mt-2 flex flex-col gap-2 sm:flex-row"
            onSubmit={async (e) => {
              e.preventDefault();
              setInviteError(null);
              const result = await signUp(inviteName, inviteEmail, "changeme123");
              if (result.ok) {
                setInviteName("");
                setInviteEmail("");
                // signUp signs the new user in; restore the admin session.
                const admin = users.find((u) => u.role === "admin");
                if (admin) useAccounts.setState({ session: { userId: admin.id, role: "admin" } });
              } else {
                setInviteError(result.error ?? "Could not create account.");
              }
            }}
          >
            <input
              required
              placeholder="Name"
              value={inviteName}
              onChange={(e) => setInviteName(e.target.value)}
              className="min-h-9 flex-1 rounded-lg border border-border bg-background px-2 text-sm outline-none"
            />
            <input
              required
              type="email"
              placeholder="Email"
              value={inviteEmail}
              onChange={(e) => setInviteEmail(e.target.value)}
              className="min-h-9 flex-1 rounded-lg border border-border bg-background px-2 text-sm outline-none"
            />
            <button type="submit" className="press min-h-9 rounded-lg bg-primary px-3 text-xs font-semibold text-primary-foreground">
              Add (temp password: changeme123)
            </button>
          </form>
          {inviteError && <p className="mt-2 text-xs text-negative">{inviteError}</p>}
        </Panel>

        <div className="space-y-3">
          {users.map((u) => (
            <UserCard key={u.id} id={u.id} />
          ))}
          {users.length === 0 && <p className="text-sm text-muted-foreground">No accounts yet.</p>}
        </div>
      </Section>

      <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {ADMIN_SOURCES.map((source) => (
          <Stat key={source.name} label={source.name} value={String(source.rows)} hint={source.freshness} tone="default" />
        ))}
      </div>

      <Section title="Data sources" hint="Seeded only — no live feed is connected.">
        <Panel className="p-4">
          <div className="space-y-2 text-sm text-muted-foreground">
            {ADMIN_SOURCES.map((source) => (
              <div key={source.name} className="flex items-center justify-between gap-2">
                <span className="flex items-center gap-2">
                  <Database className="size-3.5" /> {source.name}
                </span>
                <span className="font-mono text-[0.65rem]">
                  {source.status} · {source.rows} rows
                </span>
              </div>
            ))}
          </div>
        </Panel>
      </Section>

      <Section title="Model" hint="demo-0.1 — illustrative, not calibrated.">
        <Panel className="p-4">
          <div className="space-y-3 text-sm text-muted-foreground">
            <div className="flex justify-between">
              <span>Version</span>
              <span className="font-mono">{ADMIN_MODEL.version}</span>
            </div>
            <div className="flex justify-between">
              <span>Calibrated</span>
              <span className="text-negative">No</span>
            </div>
            <p className="mt-1 text-[0.64rem]">{ADMIN_MODEL.note}</p>
          </div>
        </Panel>
      </Section>
    </Shell>
  );
}
