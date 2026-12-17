/**
 * Live data integration boundary (server-only).
 *
 * REAL integrations (UNAVAILABLE until configured with real keys):
 * - THE_ODDS_API_KEY: https://the-odds-api.com/ (free tier available; user must sign up)
 * - API_FOOTBALL_KEY: https://www.api-football.com/ (free plan available; user must sign up)
 * - FOOTBALL_DATA_API_KEY: https://www.football-data.org/ (free tier available; user must sign up)
 *
 * Never hardcode keys. Never fabricate live odds/results.
 */
import { env } from "@/lib/env.server";

export type IntegrationName = "odds" | "football" | "payments" | "push" | "bookmaker";

export type IntegrationStatus = {
  name: IntegrationName;
  label: string;
  configured: boolean;
  mode: "live" | "sample";
  note: string;
};

export function getIntegrationStatuses(): IntegrationStatus[] {
  const oddsKey = env("THE_ODDS_API_KEY");
  const footballKey = env("API_FOOTBALL_KEY") || env("FOOTBALL_DATA_API_KEY");
  const payments = env("PAYSTACK_SECRET_KEY") || env("FLUTTERWAVE_SECRET_KEY");
  const push = env("VAPID_PUBLIC_KEY") && env("VAPID_PRIVATE_KEY");
  const bookmaker = env("BOOKMAKER_API_KEY");
  return [
    {
      name: "odds",
      label: "Live odds feed",
      configured: Boolean(oddsKey),
      mode: oddsKey ? "live" : "sample",
      note: oddsKey
        ? "THE_ODDS_API_KEY detected. Live odds adapter can be used."
        : "No THE_ODDS_API_KEY. Showing sample board. Free tier signup: https://the-odds-api.com/",
    },
    {
      name: "football",
      label: "Fixtures/scores feed",
      configured: Boolean(footballKey),
      mode: footballKey ? "live" : "sample",
      note: footballKey
        ? "Football data key detected."
        : "No API_FOOTBALL_KEY/FOOTBALL_DATA_API_KEY. Showing sample fixtures. Free tier: https://www.api-football.com/ or https://www.football-data.org/",
    },
    {
      name: "payments",
      label: "VIP payments",
      configured: Boolean(payments),
      mode: payments ? "live" : "sample",
      note: payments
        ? "Payment provider key detected. Webhook signature verification must be enabled before production."
        : "No PAYSTACK_SECRET_KEY/FLUTTERWAVE_SECRET_KEY. Payments unavailable.",
    },
    {
      name: "push",
      label: "Push notifications",
      configured: Boolean(push),
      mode: push ? "live" : "sample",
      note: push
        ? "VAPID keys detected."
        : "No VAPID_PUBLIC_KEY/VAPID_PRIVATE_KEY. Push unavailable.",
    },
    {
      name: "bookmaker",
      label: "Bookmaker/bet placement",
      configured: Boolean(bookmaker),
      mode: bookmaker ? "live" : "sample",
      note: bookmaker
        ? "Bookmaker key detected. Real placement requires provider-specific compliance/review."
        : "No BOOKMAKER_API_KEY. Bet placement unavailable (no simulated placement).",
    },
  ];
}

export function hasLiveOdds(): boolean {
  return Boolean(env("THE_ODDS_API_KEY"));
}
