#!/usr/bin/env bash
# Auto-deploy for the Cublocks telemetry server.
#
# Run every minute by cron on the VPS (see README, "Automatic deploy").
# When GitHub has new commits on the branch that change telemetry-server/,
# it pulls them, runs `npm ci` if the packages changed, restarts the pm2 app
# and checks that the server answers. If it doesn't, it goes back to the
# previous version. Everything is written to telemetry-server/auto-deploy.log.

set -uo pipefail

BRANCH="${BRANCH:-cublocksDesktop}"
APP="${APP:-cublocks-telemetry}"
HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPO="$(cd "$HERE/.." && pwd)"
LOG="$HERE/auto-deploy.log"
LOCK="/tmp/cublocks-telemetry-deploy.lock"
FAILED="$HERE/.auto-deploy-failed"   # a version that did not start: don't retry it

# cron starts with an almost empty PATH: add nvm's node/npm and pm2
NODE_BIN="$(ls -d "$HOME"/.nvm/versions/node/*/bin 2>/dev/null | sort -V | tail -1)"
export PATH="$PATH:${NODE_BIN:+$NODE_BIN:}/usr/local/bin:/usr/bin:/bin"
PM2="$(command -v pm2 || ls /usr/lib/node_modules/pm2/bin/pm2 /usr/local/lib/node_modules/pm2/bin/pm2 2>/dev/null | head -1)"

log() { echo "[$(date '+%Y-%m-%d %H:%M:%S')] $*" >> "$LOG"; }

# Only one run at a time
exec 9>"$LOCK"
flock -n 9 || exit 0

cd "$REPO" || { log "ERROR: cannot open $REPO"; exit 1; }

git fetch --quiet origin "$BRANCH" 2>>"$LOG" || { log "ERROR: git fetch failed"; exit 1; }

OLD="$(git rev-parse HEAD)"
NEW="$(git rev-parse "origin/$BRANCH")"
[ "$OLD" = "$NEW" ] && exit 0   # nothing new
[ "$(cat "$FAILED" 2>/dev/null)" = "$NEW" ] && exit 0   # already tried, it failed

# New commits, but nothing for the server: just move along quietly
if git diff --quiet "$OLD" "$NEW" -- telemetry-server/; then
  git merge --ff-only --quiet "origin/$BRANCH" 2>>"$LOG" \
    && log "Updated to ${NEW:0:8} (no server changes, no restart)" \
    || log "ERROR: could not update to ${NEW:0:8} (local changes on the VPS?). Run: git status"
  exit 0
fi

log "New version ${NEW:0:8} (was ${OLD:0:8}): $(git log -1 --format=%s "$NEW")"
if ! git merge --ff-only --quiet "origin/$BRANCH" 2>>"$LOG"; then
  log "ERROR: could not update (local changes on the VPS?). Run: git status"
  exit 1
fi

cd "$HERE"
PACKAGES_CHANGED=0
git diff --quiet "$OLD" "$NEW" -- telemetry-server/package.json telemetry-server/package-lock.json || PACKAGES_CHANGED=1

install_and_restart() {
  if [ "$PACKAGES_CHANGED" = 1 ]; then
    npm ci --omit=dev --no-audit --no-fund >>"$LOG" 2>&1 9>&- || return 1
  fi
  [ -n "$PM2" ] || { log "ERROR: pm2 not found"; return 1; }
  "$PM2" restart "$APP" --update-env >>"$LOG" 2>&1 9>&- || return 1
}

PORT="$(grep -E '^PORT=' "$HERE/.env" 2>/dev/null | tail -1 | cut -d= -f2 | tr -d '"'"'"' \r')"
PORT="${PORT:-3000}"
healthy() {
  for _ in $(seq 1 15); do
    sleep 2
    curl -fsS --max-time 3 "http://127.0.0.1:$PORT/" >/dev/null 2>&1 && return 0
  done
  return 1
}

if install_and_restart && healthy; then
  log "OK: running ${NEW:0:8}"
  rm -f "$FAILED"
  exit 0
fi

log "ERROR: ${NEW:0:8} did not start. Going back to ${OLD:0:8}"
echo "$NEW" > "$FAILED"
cd "$REPO" && git reset --hard --quiet "$OLD"
cd "$HERE"
PACKAGES_CHANGED=$PACKAGES_CHANGED install_and_restart
if healthy; then
  log "Back on ${OLD:0:8}. Fix the problem and push again. See: pm2 logs $APP"
else
  log "ERROR: the previous version does not start either. See: pm2 logs $APP"
fi
# Stay on the old version until a newer commit arrives
exit 1
