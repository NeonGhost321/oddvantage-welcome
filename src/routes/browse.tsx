import { createFileRoute } from "@tanstack/react-router";
import { Search, X } from "lucide-react";
import { useMemo, useState } from "react";
import { Shell } from "@/components/shell";
import { MatchCard } from "@/components/match-card";
import { FIXTURES, SPORTS } from "@/lib/board";
import { cn } from "@/lib/cn";

export const Route = createFileRoute("/browse")({
  component: Browse,
});

function Browse() {
  const [q, setQ] = useState("");
  const [sport, setSport] = useState("All");
  const [status, setStatus] = useState<"all" | "live" | "upcoming">("all");

  const list = useMemo(() => {
    const query = q.trim().toLowerCase();
    return FIXTURES.filter((f) => {
      if (sport !== "All" && f.sport !== sport) return false;
      if (status !== "all" && f.status !== status) return false;
      if (!query) return true;
      return `${f.home} ${f.away} ${f.competition} ${f.selection}`.toLowerCase().includes(query);
    });
  }, [q, sport, status]);

  return (
    <Shell title="Browse" subtitle="Every sport">
      <div className="relative mb-4">
        <Search className="pointer-events-none absolute top-3.5 left-4 size-4 text-muted-foreground" />
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search teams, leagues, markets"
          aria-label="Search fixtures"
          className="min-h-11 w-full rounded-full border border-border bg-surface pr-12 pl-11 text-sm outline-none focus:border-primary"
        />
        {q && (
          <button type="button" aria-label="Clear search" className="absolute top-1 right-2 grid size-9 place-items-center" onClick={() => setQ("")}>
            <X className="size-4" />
          </button>
        )}
      </div>
      <div className="mb-3 flex gap-2 overflow-x-auto">
        {["All", ...SPORTS].map((item) => (
          <button
            key={item}
            type="button"
            onClick={() => setSport(item)}
            className={cn(
              "press min-h-11 shrink-0 rounded-full px-4 text-xs font-semibold",
              sport === item ? "bg-primary text-primary-foreground" : "bg-surface-2 text-muted-foreground",
            )}
          >
            {item}
          </button>
        ))}
      </div>
      <div className="mb-5 flex gap-2">
        {(["all", "live", "upcoming"] as const).map((item) => (
          <button
            key={item}
            type="button"
            onClick={() => setStatus(item)}
            className={cn(
              "press min-h-11 rounded-full border px-4 text-xs font-semibold capitalize",
              status === item ? "border-foreground text-foreground" : "border-border text-muted-foreground",
            )}
          >
            {item}
          </button>
        ))}
      </div>
      {list.length === 0 ? (
        <div className="glass rounded-2xl p-6">
          <p className="font-semibold">Nothing matches</p>
          <p className="mt-1 text-sm text-muted-foreground">Try another sport or clear the search.</p>
          <button type="button" className="press mt-4 min-h-11 rounded-full bg-foreground px-4 text-sm text-background" onClick={() => setQ("")}>
            Clear
          </button>
        </div>
      ) : (
        <div className="grid gap-3 md:grid-cols-2">
          {list.map((event, i) => (
            <MatchCard key={event.id} event={event} index={i} />
          ))}
        </div>
      )}
    </Shell>
  );
}
