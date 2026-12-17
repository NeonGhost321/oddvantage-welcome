import { crestFor, initials } from "@/lib/match-sample";
import { cn } from "@/lib/cn";

const SIZES = {
  sm: "size-6 text-[0.55rem]",
  md: "size-8 text-[0.66rem]",
  lg: "size-12 text-sm",
  xl: "size-16 text-base",
} as const;

/** Crest-style monogram badge. Deterministic colour, no external assets. */
export function TeamCrest({
  name,
  size = "md",
  className,
}: {
  name: string;
  size?: keyof typeof SIZES;
  className?: string;
}) {
  const tint = crestFor(name);
  return (
    <span
      aria-hidden="true"
      className={cn(
        "relative grid shrink-0 place-items-center rounded-full font-display font-bold tracking-tight",
        SIZES[size],
        className,
      )}
      style={{
        background: `linear-gradient(150deg, ${tint.bg}, color-mix(in oklab, ${tint.bg} 72%, black))`,
        color: tint.ink,
        boxShadow:
          "inset 0 1px 0 oklch(100% 0 0 / 30%), inset 0 -1px 0 oklch(0% 0 0 / 30%), 0 6px 14px -10px oklch(0% 0 0 / 80%)",
      }}
    >
      <span className="absolute inset-[3px] rounded-full border border-white/15" />
      {initials(name)}
    </span>
  );
}
