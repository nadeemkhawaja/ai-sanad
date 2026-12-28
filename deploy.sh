#!/bin/bash
# AI-Sanad — build, copy to the server, and restart it there.
#   ./deploy.sh             deploy
#   ./deploy.sh --dry-run   list what would be copied, and change nothing
# The server's address comes from deploy.env (see deploy.env.example).
set -euo pipefail
cd "$(dirname "$0")"

[ -f deploy.env ] || { echo "No deploy.env. Copy deploy.env.example to deploy.env and fill it in."; exit 1; }
source ./deploy.env
: "${SERVER:?Set SERVER in deploy.env}" "${APP:?Set APP in deploy.env}"
SSH="ssh${SSH_KEY:+ -i $SSH_KEY}"

DRY_RUN=""
[ "${1:-}" != "--dry-run" ] || DRY_RUN="--dry-run"

# Checked first, so that a server that is too old keeps running what it has.
VERSION=$($SSH "$SERVER" /usr/bin/node --version)
node -e 'const [a, b] = process.argv[1].slice(1).split(".").map(Number);
  process.exit(a > 22 || (a === 22 && b >= 12) || (a === 20 && b >= 19) ? 0 : 1);' "$VERSION" || {
  echo "The server has Node.js $VERSION. AI-Sanad needs 20.19 or later (for version 22: 22.12 or later)."
  exit 1
}

# The interface is built here and dist/ goes along: the server has no build step.
npm run build

# Left behind: what belongs to this computer only, and data/topics.json, where the
# server keeps the topics it has generated itself. Nothing is deleted there.
rsync -avz --progress $DRY_RUN -e "$SSH" \
  --exclude '/node_modules' --exclude '/.git' --exclude '/.claude' --exclude '/.impeccable' \
  --exclude '/server.log' --exclude '/.server.pid' --exclude '/.server-port' --exclude '.DS_Store' \
  --exclude '/data/topics.json' --exclude '/deploy.env' --exclude '/ai-sanad.service' \
  ./ "$SERVER:$APP/"

if [ -n "$DRY_RUN" ]; then
  echo "Dry run: nothing was copied or restarted."
  exit 0
fi

$SSH "$SERVER" "cd $APP && npm install --omit=dev && sudo -n systemctl restart ai-sanad.service \
  && curl -fsS --retry 10 --retry-connrefused --retry-delay 1 -o /dev/null http://localhost:3210/api/status \
  && systemctl is-active ai-sanad.service"
