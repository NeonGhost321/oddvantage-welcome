import { create } from "zustand";
import { persist } from "zustand/middleware";

type PollVote = "home" | "draw" | "away";

type Prefs = {
  name: string;
  email: string;
  disclaimer: boolean;
  sports: string[];
  slip: string[];
  follow: string[];
  votes: Record<string, PollVote>;
  setProfile: (name: string, email: string) => void;
  acceptDisclaimer: () => void;
  toggleSport: (sport: string) => void;
  toggleSlip: (id: string) => void;
  clearSlip: () => void;
  toggleFollow: (id: string) => void;
  vote: (id: string, choice: PollVote) => void;
};

export const usePrefs = create<Prefs>()(
  persist(
    (set, get) => ({
      name: "",
      email: "",
      disclaimer: false,
      sports: ["Football", "Basketball", "Tennis"],
      slip: [],
      follow: [],
      votes: {},
      setProfile: (name, email) => set({ name, email }),
      acceptDisclaimer: () => set({ disclaimer: true }),
      toggleSport: (sport) => {
        const has = get().sports.includes(sport);
        set({
          sports: has ? get().sports.filter((s) => s !== sport) : [...get().sports, sport],
        });
      },
      toggleSlip: (id) => {
        const has = get().slip.includes(id);
        set({ slip: has ? get().slip.filter((s) => s !== id) : [...get().slip, id] });
      },
      clearSlip: () => set({ slip: [] }),
      toggleFollow: (id) => {
        const has = get().follow.includes(id);
        set({ follow: has ? get().follow.filter((s) => s !== id) : [...get().follow, id] });
      },
      vote: (id, choice) => set({ votes: { ...get().votes, [id]: choice } }),
    }),
    { name: "odd-vantage-prefs" },
  ),
);
