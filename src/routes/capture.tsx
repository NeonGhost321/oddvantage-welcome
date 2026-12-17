import { createFileRoute, Link } from "@tanstack/react-router";
import { Shell } from "@/components/shell";
import { Sparkles, ClipboardList } from "lucide-react";
import { DemoTag, Empty, Panel, Section } from "@/components/app-ui";
import { analyseSlip, type SlipAnalysis } from "@/lib/insights";
import { FIXTURES, byId, pct } from "@/lib/board";
import { usePrefs } from "@/lib/prefs";
import { useState } from "react";
import { cn } from "@/lib/cn";

export const Route = createFileRoute("/capture")({
  component: Capture,
});

function Capture() {
  const slip = usePrefs((s) => s.slip);
  const toggleSlip = usePrefs((s) => s.toggleSlip);
  const clearSlip = usePrefs((s) => s.clearSlip);
  const [raw, setRaw] = useState("");
  const [parsed, setParsed] = useState<string[]>([]);

  function parseInput() {
    const ids = raw
      .split(/[\s,;]+/)
      .map((s) => s.trim())
      .filter(Boolean);
    const valid = ids.filter((id) => Boolean(byId(id)));
    setParsed(valid);
  }

  function addAll() {
    parsed.forEach((id) => toggleSlip(id));
    setRaw("");
    setParsed([]);
  }

  const analysis: SlipAnalysis = analyseSlip(parsed);

  return (
    <Shell title="Capture slip" subtitle="Paste selections from text">
      <DemoTag>Sample board</DemoTag>

      <Section title="Paste your selection IDs" hint="Comma, space or newline separated. Example: ars-che, rma-bar, mci-liv">
        <Panel className="p-4">
          <textarea
            value={raw}
            onChange={(e) => setRaw(e.target.value)}
            placeholder="ars-che, rma-bar, mci-liv"
            className="w-full min-h-[120px] rounded-xl border border-border p-3 text-sm font-mono focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-primary"
          />
          <div className="mt-3 flex items-center gap-3">
            <button
              type="button"
              onClick={parseInput}
              disabled={!raw.trim()}
              className="press inline-flex min-h-9 items-center gap-1 rounded-full bg-primary px-3 text-xs font-semibold text-primary-foreground disabled:opacity-40"
            >
              <ClipboardList className="size-4" /> Parse
            </button>
            <button
              type="button"
              onClick={clearSlip}
              className="press text-xs text-negative underline underline-offset-4"
            >
              Clear slip
            </button>
          </div>
        </Panel>
      </Section>

      {parsed.length > 0 && (
        <Section title={`Parsed ${parsed.length} selection${parsed.length !== 1 ? "s" : ""}`} hint="Valid fixture IDs only.">
          <div className="space-y-2">
            {parsed.map((id) => {
              const f = byId(id);
              const onSlip = slip.includes(id);
              return (
                <div key={id} className="tap-row glass flex items-center gap-3 rounded-2xl p-3.5">
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold">{f ? `${f.homeShort} vs ${f.awayShort}` : id}</p>
                    <p className="truncate text-xs text-muted-foreground">{f ? f.competition : "Unknown fixture ID"}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => toggleSlip(id)}
                    aria-pressed={onSlip}
                    className={cn(
                      "press shrink-0 rounded-full p-1",
                      onSlip ? "bg-primary/15 text-primary ring-1 ring-primary/40" : "text-muted-foreground hover:text-primary",
                    )}
                  >
                    {onSlip ? "✓" : "+"}
                  </button>
                </div>
              );
            })}
          </div>
          <div className="mt-3 flex items-center gap-3">
            <button
              type="button"
              onClick={addAll}
              disabled={parsed.every((id) => slip.includes(id))}
              className="press inline-flex min-h-9 items-center gap-1 rounded-full bg-primary px-3 text-xs font-semibold text-primary-foreground disabled:opacity-40"
            >
              <Sparkles className="size-4" /> Add all to slip
            </button>
            <Link to="/slip" className="press text-xs text-primary underline underline-offset-4">
              View slip analysis
            </Link>
          </div>
        </Section>
      )}

      {parsed.length > 0 && analysis.picks.length > 0 && (
        <Section title="Capture risk" hint="Same analysis as the slip page.">
          <Panel className="p-4">
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>
                Combined probability: <strong>{pct(analysis.combined)}</strong> (assumes independence)
              </li>
              <li>
                Average edge: <strong>{analysis.averageEdge >= 0 ? "+" : ""}{pct(analysis.averageEdge, 1)}</strong>
              </li>
              {analysis.risk !== "low" && (
                <li className="text-negative">
                  Risk level: <strong>{analysis.risk.charAt(0).toUpperCase() + analysis.risk.slice(1)}</strong>
                </li>
              )}
            </ul>
          </Panel>
        </Section>
      )}

      {raw.trim() && parsed.length === 0 && (
        <Empty title="No valid fixture IDs found" body="Paste IDs from the board (e.g. ars-che, rma-bar). Unknown IDs are ignored." action={{ to: "/predictions", label: "Open the board" }} />
      )}

      <p className="mt-5 text-[0.68rem] text-center text-muted-foreground">
        Capture is a parsing tool on seeded sample data. It does not place bets or connect to live odds.
      </p>
    </Shell>
  );
}
