import { Moon, Sun } from "lucide-react";
import { useTheme } from "@/lib/use-theme";
import { cn } from "@/lib/cn";

/** Icon button that flips the stored theme. Used where space is tight. */
export function ThemeIconButton() {
  const { theme, setTheme } = useTheme();
  const light = theme === "light";
  return (
    <button
      type="button"
      onClick={() => setTheme(light ? "dark" : "light")}
      className="press grid size-10 shrink-0 place-items-center rounded-full border border-border text-muted-foreground hover:text-foreground"
      aria-label={light ? "Switch to dark theme" : "Switch to light theme"}
      aria-pressed={light}
      title={light ? "Dark theme" : "Light theme"}
    >
      {light ? <Moon className="size-4" /> : <Sun className="size-4" />}
    </button>
  );
}

/** Segmented Dark / Light control for menus and settings sections. */
export function ThemeToggle({ className }: { className?: string }) {
  const { theme, setTheme } = useTheme();
  const options = [
    { value: "dark" as const, label: "Dark", icon: Moon },
    { value: "light" as const, label: "Light", icon: Sun },
  ];
  return (
    <div
      className={cn("inline-flex items-center gap-1 rounded-full border border-border bg-surface/60 p-1", className)}
      role="group"
      aria-label="Theme"
    >
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          onClick={() => setTheme(o.value)}
          aria-pressed={theme === o.value}
          className={cn(
            "press inline-flex min-h-9 items-center gap-1.5 rounded-full px-3.5 text-sm font-medium",
            theme === o.value ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground",
          )}
        >
          <o.icon className="size-4" />
          {o.label}
        </button>
      ))}
    </div>
  );
}
