const SPORTS = [
  "Football",
  "Basketball",
  "Tennis",
  "Golf",
  "NFL",
  "Ice hockey",
  "Cricket",
  "MMA",
  "Rugby",
  "Baseball",
];

export function Marquee() {
  // Two identical runs so the -50% translate loops seamlessly.
  const run = [...SPORTS, ...SPORTS];

  return (
    <div className="relative border-y border-ink/[0.07] bg-ink/[0.015] py-4">
      <div className="marquee">
        <div className="marquee-track" aria-hidden>
          {run.map((sport, index) => (
            <span
              key={`${sport}-${index}`}
              className="flex shrink-0 items-center gap-3.5 font-mono text-[0.68rem] uppercase tracking-[0.24em] text-ink/35"
            >
              <span className="size-1 rounded-full bg-primary/70" />
              {sport}
            </span>
          ))}
        </div>
        <span className="sr-only">Sports covered: {SPORTS.join(", ")}.</span>
      </div>
    </div>
  );
}
