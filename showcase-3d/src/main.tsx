import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { App } from "@/App";
import { initTheme } from "@/lib/theme";
import "@/styles.css";

const container = document.getElementById("root");
if (!container) throw new Error("Root element #root not found");

// Arm the CSS-gated reveals and stored theme before first paint.
document.documentElement.dataset.motion = "ready";
initTheme();

createRoot(container).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
