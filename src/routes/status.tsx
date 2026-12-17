import { createFileRoute } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import { Shell } from "@/components/shell";
import { DemoTag, Panel, Section } from "@/components/app-ui";
import { FIXTURES } from "@/lib/board";

const getStatus = createServerFn({ method: "GET" }).handler(async () => {
  const { getIntegrationStatuses } = await import("@/lib/live-data.server");
  return { integrations: getIntegrationStatuses() };
});

/**
 * Static hosts (GitHub Pages) have no server runtime, so the server function
 * rejects there. Keep the page useful with the same honest, key-free snapshot.
 */
const STATIC_STATUS = [
  {
    name: "odds",
    label: "Live odds feed",
    configured: false,
    mode: "sample" as const,
    note: "Static build — no server runtime. Sample board in use. Add THE_ODDS_API_KEY on a hosted deployment to go live.",
  },
  {
    name: "football",
    label: "Fixtures/scores feed",
    configured: false,
    mode: "sample" as const,
    note: "Static build — no server runtime. Sample fixtures in use. Add API_FOOTBALL_KEY or FOOTBALL_DATA_API_KEY on a hosted deployment to go live.",
  },
];

export const Route = createFileRoute("/status")({
  loader: async () => {
    try {
      return await getStatus();
    } catch {
      return { integrations: STATIC_STATUS };
    }
  },
  component: Status,
});

function Status() {
  const { integrations } = Route.useLoaderData();
  const live = FIXTURES.filter((f) => f.status === "live").length;

  return (
    <Shell title="Data status" subtitle="Provenance & integrations">
      <div className="grid gap-3 sm:grid-cols-3">
        {[
          ["Board", "Sample research set"],
          ["Fixtures", String(FIXTURES.length)],
          ["Live now (sample)", String(live)],
        ].map(([k, v]) => (
          <div key={k} className="glass rounded-2xl p-4">
            <p className="text-xs uppercase tracking-wider text-muted-foreground">{k}</p>
            <p className="mt-1 font-display text-2xl font-semibold">{v}</p>
          </div>
        ))}
      </div>

      <Section title="Live integrations" hint="Real providers activate only when real keys are configured. No simulated live success.">
        <div className="space-y-2.5">
          {integrations.map((item) => (
            <Panel key={item.name} className="p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="font-semibold">{item.label}</p>
                <span className={item.configured ? "rounded-full bg-primary/15 px-2.5 py-1 text-[0.66rem] font-semibold text-primary" : "rounded-full bg-surface-2 px-2.5 py-1 text-[0.66rem] font-semibold text-muted-foreground"}>
                  {item.configured ? "Configured" : "Unavailable / sample"}
                </span>
              </div>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{item.note}</p>
            </Panel>
          ))}
        </div>
      </Section>

      <Panel className="mt-5 p-4">
        <div className="flex items-center gap-2">
          <DemoTag>Honesty boundary</DemoTag>
        </div>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
          Prices and probabilities on this preview are a curated research set unless a real data provider key is configured.
          The assistant explains model output; it does not invent probabilities or guarantee outcomes. 18+.
        </p>
      </Panel>
    </Shell>
  );
}
