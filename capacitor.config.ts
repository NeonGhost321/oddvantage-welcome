import type { CapacitorConfig } from "@capacitor/cli";

const config: CapacitorConfig = {
  appId: "app.oddvantage.mobile",
  appName: "ODD-Vantage",
  webDir: ".output/public",
  server: {
    androidScheme: "https",
  },
  backgroundColor: "#16181c",
};

export default config;
