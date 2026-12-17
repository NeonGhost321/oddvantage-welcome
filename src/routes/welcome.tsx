import { createFileRoute } from "@tanstack/react-router";
import { WelcomeLanding } from "@/components/welcome-landing";

export const Route = createFileRoute("/welcome")({
  component: WelcomeLanding,
});
