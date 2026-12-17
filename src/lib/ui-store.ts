import { create } from "zustand";
import { persist } from "zustand/middleware";

type UIState = {
  seen: string[];
  markSeen: (id: string) => void;
  markAllSeen: (ids: string[]) => void;
  xp: number;
  addXp: (amount: number) => void;
  lastCheckIn: string;
  streak: number;
  checkIn: () => void;
  cashbackPct: number;
  setCashbackPct: (value: number) => void;
  vip: boolean;
  setVip: (value: boolean) => void;
};

function today() {
  return new Date().toISOString().slice(0, 10);
}

export const useUI = create<UIState>()(
  persist(
    (set, get) => ({
      seen: [],
      markSeen: (id) => {
        if (get().seen.includes(id)) return;
        set({ seen: [...get().seen, id] });
      },
      markAllSeen: (ids) => set({ seen: Array.from(new Set([...get().seen, ...ids])) }),
      xp: 0,
      addXp: (amount) => set({ xp: Math.max(0, get().xp + amount) }),
      lastCheckIn: "",
      streak: 0,
      checkIn: () => {
        const day = today();
        if (get().lastCheckIn === day) return;
        const previous = get().lastCheckIn;
        const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
        const streak = previous === yesterday ? get().streak + 1 : 1;
        set({ lastCheckIn: day, streak, xp: get().xp + 25 });
      },
      cashbackPct: 25,
      setCashbackPct: (value) => set({ cashbackPct: Math.max(0, Math.min(50, Math.round(value))) }),
      vip: false,
      setVip: (value) => set({ vip: value }),
    }),
    { name: "odd-vantage-ui" },
  ),
);
