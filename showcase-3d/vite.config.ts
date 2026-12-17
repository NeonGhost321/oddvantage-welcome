import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";

// Standalone marketing surface. Deliberately isolated from the TanStack Start
// app next door: own root, own port, own build output.
export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
      "react-dom": fileURLToPath(new URL("../node_modules/react-dom", import.meta.url)),
    },
  },
  server: { host: "0.0.0.0", port: 8090, strictPort: false, allowedHosts: true },
  preview: { host: "0.0.0.0", port: 8090, allowedHosts: true },
  build: { outDir: "dist", sourcemap: false },
});
