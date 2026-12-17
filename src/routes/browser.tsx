import { createFileRoute } from "@tanstack/react-router";
import { Search } from "lucide-react";
import { useMemo, useState } from "react";
import { Shell } from "@/components/shell";
import { MatchCard } from "@/components/match-card";
import { FIXTURES, SPORTS } from "@/lib/board";
import { cn } from "@/lib/cn";

export const Route = createFileRoute("/browser")({
  component: Browser,
});

function Browser() {
  const [q, setQ] = useState("");
  const [sport, setSport] = useState("All");
  const list = useMemo(() => {
    const query = q.trim().toLowerCase();
    return FIXTURES.filter((f) => {
      if (sport !== "All" && f.sport !== sport) return false;
      if (!query) return true;
      return `${f.home} ${f.away} ${f.competition} ${f.sport}`.toLowerCase().includes(query);
    });
  }, [q, sport]);

  return (
    <Shell title="Browser" subtitle="Find a match">
      <div className="relative mb-4">
        <Search className="pointer-events-none absolute top-3.5 left-4 size-4 text-muted-foreground" />
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Teams, leagues, sports"
          aria-label="Search the board"
          className="min-h-11 w-full rounded-full border border-border bg-surface pl-11 text-sm outline-none focus:border-primary"
        />
      </div>
      <div className="mb-4 flex gap-2 overflow-x-auto">
        {["All", ...SPORTS].map((item) => (
          <button
            key={item}
            type="button"
            onClick={() => setSport(item)}
            className={cn(
              "press min-h-11 shrink-0 rounded-full px-4 text-sm",
              sport === item ? "bg-foreground text-background" : "text-muted-foreground",
            )}
          >
            {item}
          </button>
        ))}
      </div>
      {list.length === 0 ? (
        <p className="text-sm text-muted-foreground">Nothing matches that search.</p>
      ) : (
        <div className="grid gap-3">
          {list.map((event) => (
            <MatchCard key={event.id} event={event} />
          ))}
        </div>
      )}
    </Shell>
  );
}
