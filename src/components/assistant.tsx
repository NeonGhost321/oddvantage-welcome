import { useState } from "react";
import { Maximize2, MessageCircle, Minimize2, Send, X } from "lucide-react";
import { askVantage } from "@/lib/ask.functions";
import { edgeOf, NEWS, pct, SPORTS, TEAM, upcomingWindow } from "@/lib/board";
import { cn } from "@/lib/cn";

const TIERS = [
  ["Tier 1", "Strong agreement. Uncertainty is tight."],
  ["Tier 2", "A real gap versus the price, with open questions."],
  ["Tier 3", "The value is there, but variance is high."],
  ["Tier 4", "Exploratory. Interesting, not a confident stake."],
];

const STEPS = [
  ["Read the edge", "Model % is ours. The price is the book. Edge is the gap. A positive edge means the odds may be generous, not that the result is certain."],
  ["Open a match", "Every card opens form, injuries, how the price moved, and why the pick was made."],
  ["Build a slip", "Add picks, then check Profile. Shared risks between them are spelled out."],
  ["Ask here", "Hold the small Vantage pill, or use Chat now. One question at a time."],
];

export function Assistant({
  seed = "",
  presentation = "inline",
  onClose,
}: {
  seed?: string;
  presentation?: "inline" | "screen";
  onClose?: () => void;
}) {
  const [open, setOpen] = useState(presentation === "screen");
  const [full, setFull] = useState(false);
  const [prompt, setPrompt] = useState(seed);
  const [answer, setAnswer] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const picks = upcomingWindow().slice(0, 3);

  async function send(text?: string) {
    const q = (text ?? prompt).trim();
    if (!q || busy) return;
    setPrompt(q);
    setBusy(true);
    setError("");
    setAnswer("");
    try {
      const res = await askVantage({ data: { prompt: q } });
      if (res.ok) setAnswer(res.text);
      else setError(res.error);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Assistant unavailable.");
    } finally {
      setBusy(false);
    }
  }

  function close() {
    setOpen(false);
    setFull(false);
    onClose?.();
  }

  const thread = (
    <div className="chat-thread">
      {(busy || answer || error) && prompt && <p className="chat-user">{prompt}</p>}
      {busy && <p className="chat-msg opacity-70">Reading the board…</p>}
      {error && <p className="chat-msg text-negative">{error}</p>}
      {answer && <p className="chat-msg">{answer}</p>}
      {!busy && !error && !answer && (
        <p className="chat-msg opacity-80">
          Ask about a match, the edge, or a tier. Answers are research, never a guaranteed result.
        </p>
      )}
    </div>
  );

  const compose = (
    <form
      className="chat-compose"
      onSubmit={(e) => {
        e.preventDefault();
        void send();
      }}
    >
      <input
        value={prompt}
        onChange={(e) => setPrompt(e.target.value)}
        placeholder="Ask about a match, a slip, or the model"
        className="min-h-11 w-full rounded-full border border-border bg-background px-4 outline-none focus:border-primary"
      />
      <button
        type="submit"
        disabled={busy}
        className="press grid size-11 shrink-0 place-items-center rounded-full bg-foreground text-background disabled:opacity-50"
        aria-label="Send"
      >
        <Send className="size-4" />
      </button>
    </form>
  );

  const prompts = (
    <div className="chat-prompts">
      {["What does a positive edge mean?", "How should I read a tier?", "What should I check before a slip?"].map((q) => (
        <button key={q} type="button" className="chat-ask press" onClick={() => void send(q)}>
          {q}
        </button>
      ))}
    </div>
  );

  if (presentation === "screen") {
    return (
      <div className={cn("chat-screen", full && "is-full")} role="dialog" aria-label="Vantage assistant">
        <header className="chat-head">
          <div className="min-w-0 pr-2">
            <p className="font-display text-lg font-semibold">Vantage assistant</p>
            <p className="mt-0.5 text-xs opacity-70">Research only. Not a guarantee. One question at a time.</p>
          </div>
          <div className="chat-tools">
            <button
              type="button"
              className="chat-expand press"
              aria-label={full ? "Shrink chat" : "Expand chat to full screen"}
              onClick={() => setFull((v) => !v)}
            >
              {full ? <Minimize2 className="size-4" /> : <Maximize2 className="size-4" />}
            </button>
            <button type="button" aria-label="Close assistant" onClick={close} className="chat-expand press">
              <X className="size-4" />
            </button>
          </div>
        </header>
        <div className="chat-body mt-3">
          {full && (
            <aside className="chat-board" aria-label="ODD-Vantage reference">
              <div className="chat-chip">
                <p className="text-xs font-semibold uppercase tracking-widest opacity-60">ODD-Vantage</p>
                <p className="mt-1 leading-relaxed">
                  Sports intelligence. A different perspective. The desk sets a model probability next to the market price and says, in plain language, what it does not know. Feed is the board, Home is today’s card, Research kit is the why. 18+ only. Research and estimates, never a guaranteed outcome.
                </p>
              </div>
              <div className="chat-chip">
                <p className="font-semibold">How to use the desk</p>
                <ol className="mt-1 space-y-1">
                  {STEPS.map(([title, body], i) => (
                    <li key={title}>
                      <span className="font-semibold">{i + 1}. {title}.</span> {body}
                    </li>
                  ))}
                </ol>
              </div>
              <div className="chat-chip">
                <p className="font-semibold">Tiers</p>
                {TIERS.map(([name, body]) => (
                  <p key={name} className="mt-1">
                    <span className="font-semibold">{name}.</span> {body}
                  </p>
                ))}
              </div>
              <div className="chat-chip">
                <p className="font-semibold">On the board now</p>
                <ul className="mt-1 space-y-1">
                  {picks.map((event) => (
                    <li key={event.id}>
                      {event.homeShort} vs {event.awayShort} · {event.sport} · {event.selection} · {pct(event.model)} · edge{" "}
                      {(edgeOf(event.model, event.odds) * 100).toFixed(1)} pts · Tier {event.tier}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="chat-chip">
                <p className="font-semibold">Desk notes</p>
                <ul className="mt-1 space-y-1">
                  {NEWS.slice(0, 3).map((story) => (
                    <li key={story.id}>
                      {story.tag} · {story.title}
                    </li>
                  ))}
                </ul>
                <p className="mt-2 opacity-80">Sports: {SPORTS.join(", ")}.</p>
                <p className="mt-1 opacity-80">
                  Desk: {TEAM.map((person) => `${person.name} (${person.role})`).join(" · ")}.
                </p>
              </div>
            </aside>
          )}
          {thread}
          {prompts}
        </div>
        {compose}
      </div>
    );
  }

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => {
          setOpen(true);
          if (seed) setPrompt(seed);
        }}
        className="press inline-flex min-h-11 items-center gap-2 rounded-full bg-primary px-4 text-sm font-semibold text-primary-foreground"
      >
        <MessageCircle className="size-4" />
        Chat now
      </button>
    );
  }

  return (
    <div className="glass flex flex-col rounded-2xl p-4">
      <div className="mb-2 flex items-center justify-between">
        <p className="font-semibold">Vantage assistant</p>
        <button type="button" aria-label="Close assistant" onClick={close} className="press rounded-full p-2">
          <X className="size-4" />
        </button>
      </div>
      {thread}
    </div>
  );
}
