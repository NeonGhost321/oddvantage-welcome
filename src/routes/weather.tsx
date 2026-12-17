import { createFileRoute, Link } from "@tanstack/react-router";
import { Shell } from "@/components/shell";
import { FIXTURES } from "@/lib/board";

export const Route = createFileRoute("/weather")({
  component: Weather,
});

const SKY = ["Clear", "Cloud", "Light rain", "Wind", "Cold snap"] as const;

function conditions(id: string) {
  const n = id.split("").reduce((sum, ch) => sum + ch.charCodeAt(0), 0);
  return {
    sky: SKY[n % SKY.length],
    temp: 8 + (n % 22),
    wind: 6 + (n % 28),
  };
}

function Weather() {
  const cards = FIXTURES.filter((f) => f.status !== "finished").slice(0, 8);
  return (
    <Shell title="Weather" subtitle="Match conditions">
      <p className="mb-4 text-sm text-muted-foreground">
        Desk notes for the card, not a live forecast. Use them as context, not a reason to bet.
      </p>
      <ul className="space-y-3">
        {cards.map((event) => {
          const sky = conditions(event.id);
          return (
            <li key={event.id}>
              <Link
                to="/match/$eventId"
                params={{ eventId: event.id }}
                className="tap-row glass block rounded-2xl p-4"
              >
                <p className="text-xs uppercase tracking-widest text-primary">
                  {event.shortName} · {event.country}
                </p>
                <p className="mt-1 font-display text-lg font-semibold">
                  {event.homeShort} vs {event.awayShort}
                </p>
                <p className="mt-2 text-sm text-muted-foreground">
                  {sky.sky} · {sky.temp}°C · wind {sky.wind} km/h
                </p>
              </Link>
            </li>
          );
        })}
      </ul>
    </Shell>
  );
}
