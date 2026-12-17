import localtunnel from "localtunnel";
const tunnel = await localtunnel({ port: 8080 });
console.log("TUNNEL_URL " + tunnel.url);
tunnel.on("close", () => process.exit(0));
tunnel.on("error", (err) => { console.error("tunnel error", err); });
