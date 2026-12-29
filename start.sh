#!/usr/bin/env bash
# AI-Sanad — build the frontend and start the server on a fixed port.
#   ./start.sh                   → http://localhost:3210
#   PORT=4000 ./start.sh         → custom port
#   HOST=127.0.0.1 ./start.sh    → only this computer can open it
# PORT and HOST can also be set in .env.
set -euo pipefail
cd "$(dirname "$0")"

from_env() { sed -n "s/^$1=//p" .env 2>/dev/null | tail -1 | tr -d "\"' \r" || true; }
PORT="${PORT:-$(from_env PORT)}"
PORT="${PORT:-3210}"
HOST="${HOST:-$(from_env HOST)}"
PID_FILE=".server.pid"
LOG_FILE="server.log"

# After a reboot the number in the file may belong to some other program.
running() { [ -f "$PID_FILE" ] && ps -p "$(cat "$PID_FILE")" -o command= 2>/dev/null | grep -q 'server/index.js'; }

if running; then
  echo "Already running (PID $(cat "$PID_FILE")). Use ./stop.sh first."
  exit 1
fi

if lsof -nP -iTCP:"$PORT" -sTCP:LISTEN >/dev/null 2>&1; then
  echo "Port $PORT is already in use by another program."
  echo "Stop that program, or run:  PORT=4000 ./start.sh"
  exit 1
fi

if [ ! -f .env ]; then
  echo "⚠️  No .env file found, so there is no model to answer yet."
  echo "   Run:  cp .env.example .env   and fill in a local model or a free-tier key."
fi

# Also after an update that changed the dependencies.
if [ ! -d node_modules ] || [ package-lock.json -nt node_modules/.package-lock.json ]; then
  npm install
fi
echo "Building frontend…"
npm run build --silent

PORT="$PORT" HOST="$HOST" nohup node server/index.js > "$LOG_FILE" 2>&1 &
echo $! > "$PID_FILE"

# Wait until it answers, for up to 10 seconds.
URL="http://localhost:$PORT"
case "$HOST" in ''|0.0.0.0|::|127.0.0.1|localhost) ;; *) URL="http://$HOST:$PORT" ;; esac
for _ in $(seq 40); do
  running || break
  curl -fs -o /dev/null "$URL/api/status" && break
  sleep 0.25
done

if ! running; then
  echo "❌ Server failed to start — see $LOG_FILE"
  rm -f "$PID_FILE"
  exit 1
fi

echo ""
echo "✅ AI-Sanad running  →  $URL"
case "$HOST" in ''|0.0.0.0|::)
  IP=$(ipconfig getifaddr en0 2>/dev/null || ipconfig getifaddr en1 2>/dev/null || true)
  [ -z "$IP" ] || echo "   On other devices  →  http://$IP:$PORT  (no microphone there: browsers want https)"
esac
echo "   PID $(cat "$PID_FILE") · log: $LOG_FILE · stop with ./stop.sh"

# localhost rather than the network address: only there does the browser allow
# the microphone and the clipboard.
open "$URL" 2>/dev/null || true
