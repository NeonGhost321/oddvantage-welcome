#!/usr/bin/env bash
# Start ODD-Vantage previews (if down) and print LAN + external tunnel links.
# Usage: bash scripts/live-links.sh [--no-start]
set -u
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
OUT="${TMPDIR:-/tmp/opencode}/live-links.txt"
mkdir -p "$(dirname "$OUT")"

up() { curl -s --max-time 6 -o /dev/null "http://127.0.0.1:$1/"; }

if [ "${1:-}" != "--no-start" ]; then
  if ! up 8080; then
    (cd "$ROOT" && setsid nohup npm run dev > /tmp/opencode/dev8080.log 2>&1 &)
    echo "started main dev server (8080)..."
  fi
  if ! up 8090; then
    (cd "$ROOT/showcase-3d" && setsid nohup node ../node_modules/vite/bin/vite.js preview --host 0.0.0.0 --port 8090 > /tmp/opencode/showcase8090.log 2>&1 &)
    echo "started showcase-3d preview (8090)..."
  fi
fi

# external tunnel per port (reuse if log already has a live URL).
# NOTE: launch at top level, never inside $() — subshell children get killed.
log_url() { grep -o "https://[a-z0-9-]*\.trycloudflare\.com" "/tmp/opencode/tunnel${1}.log" 2>/dev/null | head -1; }
EXT8080=$(log_url 8080); EXT8090=$(log_url 8090)
live() { [ -n "$1" ] && curl -sk --max-time 15 -o /dev/null "$1/"; }
if ! live "$EXT8080"; then
  setsid nohup cloudflared tunnel --url "http://127.0.0.1:8080" --no-autoupdate > /tmp/opencode/tunnel8080.log 2>&1 </dev/null &
fi
if ! live "$EXT8090"; then
  setsid nohup cloudflared tunnel --url "http://127.0.0.1:8090" --no-autoupdate > /tmp/opencode/tunnel8090.log 2>&1 </dev/null &
fi
for _ in $(seq 1 30); do
  [ -n "$(log_url 8080)" ] && [ -n "$(log_url 8090)" ] && break
  sleep 2
done
EXT8080=$(log_url 8080); EXT8090=$(log_url 8090)
EXT8080="${EXT8080:-UNAVAILABLE}"; EXT8090="${EXT8090:-UNAVAILABLE}"

{
  echo "ODD-Vantage live links ($(date '+%Y-%m-%d %H:%M %Z'))"
  for ip in $(hostname -I 2>/dev/null); do
    echo "LAN      http://${ip}:8080/landing   (main app)"
    echo "LAN      http://${ip}:8090/          (3D showcase)"
  done
  echo "External ${EXT8080}/landing   (main app)"
  echo "External ${EXT8090}/          (3D showcase)"
} | tee "$OUT"
