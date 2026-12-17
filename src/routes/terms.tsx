import { createFileRoute, Link } from "@tanstack/react-router";
import { Shell } from "@/components/shell";
import { Panel, Section } from "@/components/app-ui";

export const Route = createFileRoute("/terms")({
  component: Terms,
});

function Terms() {
  return (
    <Shell title="Terms of use" subtitle="Legal">
      <Panel className="p-5">
        <p className="text-sm leading-relaxed text-muted-foreground">
          ODD-Vantage provides sports research, model probabilities, and informational content.
          It is not a bookmaker, does not accept stakes, and does not guarantee outcomes.
          By using the app, you agree to use it lawfully and responsibly.
        </p>
      </Panel>
      <Section title="Use of the service" hint="Plain-language summary.">
        <div className="space-y-3 text-sm leading-relaxed text-muted-foreground">
          <Panel className="p-4">You must be of legal age in your jurisdiction (18+ where applicable). You are responsible for complying with local laws.</Panel>
          <Panel className="p-4">Predictions, tiers, and probabilities are estimates based on available data. They are not guarantees, financial advice, or betting instructions.</Panel>
          <Panel className="p-4">Do not misuse the service, attempt unauthorized access, or present ODD-Vantage content as guaranteed wins.</Panel>
          <Panel className="p-4">Paid/VIP features, if enabled, are subject to the pricing and refund rules shown at purchase time. No outcome-based guarantee is offered.</Panel>
        </div>
      </Section>
      <p className="mt-6 text-sm text-muted-foreground">See also <Link to="/privacy" className="text-primary hover:underline">Privacy</Link> and <Link to="/disclaimer" className="text-primary hover:underline">Disclaimer</Link>.</p>
    </Shell>
  );
}
