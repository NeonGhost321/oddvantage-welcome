import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Shell } from "@/components/shell";
import { NEWS } from "@/lib/board";

export const Route = createFileRoute("/messages")({
  component: Messages,
});

const STARTERS = [
  { from: "Desk", body: "Your board for the next three days is ready. Edges are estimates, not promises." },
  ...NEWS.slice(0, 3).map((story) => ({
    from: story.source,
    body: `${story.title}. ${story.summary}`,
  })),
];

function Messages() {
  const [notes, setNotes] = useState(STARTERS);
  const [draft, setDraft] = useState("");

  return (
    <Shell title="Messages" subtitle="Desk inbox">
      <ul className="space-y-3">
        {notes.map((note, i) => (
          <li key={`${note.from}-${i}`} className="glass rounded-2xl p-4">
            <p className="text-xs font-semibold uppercase tracking-widest text-primary">{note.from}</p>
            <p className="mt-1 text-sm leading-relaxed">{note.body}</p>
          </li>
        ))}
      </ul>
      <form
        className="mt-4 flex gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          const body = draft.trim();
          if (!body) return;
          setNotes((list) => [...list, { from: "You", body }]);
          setDraft("");
        }}
      >
        <input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder="Note to the desk"
          aria-label="Message"
          className="min-h-11 w-full rounded-full border border-border bg-surface px-4 text-sm outline-none focus:border-primary"
        />
        <button type="submit" className="press min-h-11 rounded-full bg-primary px-4 text-sm font-semibold text-primary-foreground">
          Send
        </button>
      </form>
    </Shell>
  );
}
