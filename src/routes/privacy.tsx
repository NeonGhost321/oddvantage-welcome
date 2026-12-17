import { createFileRoute, Link } from "@tanstack/react-router";
import { Shell } from "@/components/shell";
import { Panel, Section } from "@/components/app-ui";

export const Route = createFileRoute("/privacy")({
  component: Privacy,
});

function Privacy() {
  return (
    <Shell title="Privacy" subtitle="Legal">
      <Panel className="p-5">
        <p className="text-sm leading-relaxed text-muted-foreground">
          This page describes how ODD-Vantage handles data in the current app state.
          Live account/payment features only apply when configured and enabled.
        </p>
      </Panel>
      <Section title="Data we may handle" hint="Depends on enabled features.">
        <div className="space-y-3 text-sm leading-relaxed text-muted-foreground">
          <Panel className="p-4"><strong className="text-foreground">Local preferences.</strong> Theme, slip, and UI preferences may be stored on your device (localStorage) for functionality.</Panel>
          <Panel className="p-4"><strong className="text-foreground">Account data (if enabled).</strong> Email/login identifiers and account settings when auth is configured.</Panel>
          <Panel className="p-4"><strong className="text-foreground">Payments (if enabled).</strong> Payments are processed by the configured provider; ODD-Vantage should not store raw card details.</Panel>
          <Panel className="p-4"><strong className="text-foreground">Push (if enabled).</strong> Push subscription tokens are stored only to deliver notifications you opt into.</Panel>
        </div>
      </Section>
      <p className="mt-6 text-sm text-muted-foreground">Questions? <Link to="/support" className="text-primary hover:underline">Contact support</Link>. See <Link to="/terms" className="text-primary hover:underline">Terms</Link>.</p>
    </Shell>
  );
}
