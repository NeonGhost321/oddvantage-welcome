import { createFileRoute } from "@tanstack/react-router";
import { START } from "@/components/start";

export const Route = createFileRoute("/")({
  component: START,
});
