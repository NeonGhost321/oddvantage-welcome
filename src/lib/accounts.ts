/**
 * Local account system for ODD-Vantage.
 *
 * Device-local accounts (no server): users are stored in localStorage with a
 * SHA-256 password hash, plus the current session. The admin account can edit
 * every user's details from /admin.
 *
 * On a deployment with a database these could be synced to Postgres, but the
 * app is also served as static pages (GitHub Pages), so everything here is
 * client-side by design.
 */

import { create } from "zustand";
import { persist } from "zustand/middleware";

export type Role = "user" | "admin";

export type Account = {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  role: Role;
  createdAt: string;
  lastSeen: string | null;
  onboarded: boolean;
  sport: string | null;
  club: string | null;
  alerts: boolean;
};

export type Session = { userId: string; role: Role } | null;

type AccountsState = {
  users: Account[];
  session: Session;
  signUp: (name: string, email: string, password: string) => Promise<{ ok: boolean; error?: string }>;
  signIn: (email: string, password: string) => Promise<{ ok: boolean; error?: string }>;
  signInAsAdmin: (email: string, password: string) => Promise<{ ok: boolean; error?: string }>;
  signOut: () => void;
  completeOnboarding: (data: { sport: string; club: string; alerts: boolean }) => void;
  updateUser: (id: string, patch: Partial<Omit<Account, "id" | "passwordHash">>) => void;
  setPassword: (id: string, password: string) => Promise<void>;
  deleteUser: (id: string) => void;
  findUser: (id: string) => Account | undefined;
};

const ADMIN_EMAIL = "admin@oddvantage.app";
const ADMIN_PASSWORD = "vantage-admin";

/** SHA-256 hex hash. SubtleCrypto needs a secure context; fall back to a plain digest. */
export async function hashPassword(password: string): Promise<string> {
  try {
    if (typeof crypto !== "undefined" && crypto.subtle) {
      const data = new TextEncoder().encode(`oddvantage::${password}`);
      const digest = await crypto.subtle.digest("SHA-256", data);
      return Array.from(new Uint8Array(digest))
        .map((b) => b.toString(16).padStart(2, "0"))
        .join("");
    }
  } catch {
    /* fall through to simple hash */
  }
  let h = 5381;
  for (let i = 0; i < password.length; i++) h = ((h << 5) + h + password.charCodeAt(i)) >>> 0;
  return `simple-${h.toString(16)}`;
}

function uid(): string {
  try {
    return crypto.randomUUID();
  } catch {
    return `u_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
  }
}

function seedAdmin(users: Account[]): Account[] {
  if (users.some((u) => u.role === "admin")) return users;
  // Precomputed hash is not possible synchronously, so the admin is seeded on
  // first admin sign-in attempt instead. See ensureAdmin() below.
  return users;
}

/** Create the built-in admin account the first time it is needed. */
async function ensureAdmin(users: Account[]): Promise<Account[]> {
  if (users.some((u) => u.role === "admin")) return users;
  const now = new Date().toISOString();
  return [
    ...users,
    {
      id: uid(),
      name: "Administrator",
      email: ADMIN_EMAIL,
      passwordHash: await hashPassword(ADMIN_PASSWORD),
      role: "admin",
      createdAt: now,
      lastSeen: null,
      onboarded: true,
      sport: null,
      club: null,
      alerts: false,
    },
  ];
}

export const ADMIN_HINT = { email: ADMIN_EMAIL, password: ADMIN_PASSWORD };

export const useAccounts = create<AccountsState>()(
  persist(
    (set, get) => ({
      users: seedAdmin([]),
      session: null,

      signUp: async (name, email, password) => {
        const clean = email.trim().toLowerCase();
        if (!name.trim()) return { ok: false, error: "Enter your name." };
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clean)) return { ok: false, error: "Enter a valid email." };
        if (password.length < 6) return { ok: false, error: "Password needs at least 6 characters." };
        if (get().users.some((u) => u.email === clean)) return { ok: false, error: "An account with this email already exists." };
        const account: Account = {
          id: uid(),
          name: name.trim(),
          email: clean,
          passwordHash: await hashPassword(password),
          role: "user",
          createdAt: new Date().toISOString(),
          lastSeen: new Date().toISOString(),
          onboarded: false,
          sport: null,
          club: null,
          alerts: false,
        };
        set({ users: [...get().users, account], session: { userId: account.id, role: "user" } });
        return { ok: true };
      },

      signIn: async (email, password) => {
        const clean = email.trim().toLowerCase();
        const user = get().users.find((u) => u.email === clean);
        if (!user) return { ok: false, error: "No account with this email." };
        if (user.passwordHash !== (await hashPassword(password))) return { ok: false, error: "Wrong password." };
        set({
          session: { userId: user.id, role: user.role },
          users: get().users.map((u) => (u.id === user.id ? { ...u, lastSeen: new Date().toISOString() } : u)),
        });
        return { ok: true };
      },

      signInAsAdmin: async (email, password) => {
        const users = await ensureAdmin(get().users);
        set({ users });
        const clean = email.trim().toLowerCase();
        const admin = users.find((u) => u.role === "admin" && u.email === clean);
        if (!admin) return { ok: false, error: "Not an admin account." };
        if (admin.passwordHash !== (await hashPassword(password))) return { ok: false, error: "Wrong admin password." };
        set({
          session: { userId: admin.id, role: "admin" },
          users: users.map((u) => (u.id === admin.id ? { ...u, lastSeen: new Date().toISOString() } : u)),
        });
        return { ok: true };
      },

      signOut: () => set({ session: null }),

      completeOnboarding: ({ sport, club, alerts }) => {
        const session = get().session;
        if (!session) return;
        set({
          users: get().users.map((u) =>
            u.id === session.userId ? { ...u, onboarded: true, sport, club, alerts } : u,
          ),
        });
      },

      updateUser: (id, patch) =>
        set({
          users: get().users.map((u) => (u.id === id ? { ...u, ...patch } : u)),
          session:
            get().session?.userId === id && patch.role
              ? { userId: id, role: patch.role }
              : get().session,
        }),

      setPassword: async (id, password) => {
        const passwordHash = await hashPassword(password);
        set({ users: get().users.map((u) => (u.id === id ? { ...u, passwordHash } : u)) });
      },

      deleteUser: (id) =>
        set({
          users: get().users.filter((u) => u.id !== id),
          session: get().session?.userId === id ? null : get().session,
        }),

      findUser: (id) => get().users.find((u) => u.id === id),
    }),
    { name: "oddvantage-accounts" },
  ),
);

export function useSessionUser(): Account | null {
  const session = useAccounts((s) => s.session);
  const users = useAccounts((s) => s.users);
  if (!session) return null;
  return users.find((u) => u.id === session.userId) ?? null;
}
