#!/bin/sh
# Publishes a checkout of this repository on a Debian server running Caddy (+ the optional
# narrator voice), with a full backup first and an automatic rollback if any check fails.
#
#   sudo SITE_ADDRESS="games.example.org" sh server/deploy/publish.sh
#
# Variables (environment):
#   SITE_ADDRESS  addresses Caddy serves, comma separated (required), e.g. "games.example.org, www.games.example.org"
#   WEB_ROOT      where the site is served from               (default /var/www/kidsvacation)
#   KEEP          files in WEB_ROOT never overwritten, space separated, e.g. "index.html" (default none)
#   NARRATOR      1 to install/update server/narrador if /opt/narrador exists (default 1)
#   FIX_SSH       1 to make sure sshd reads /etc/ssh/sshd_config.d/*.conf (default 0)
#
# Files are only added or replaced, never deleted. The Caddyfile is replaced only when the
# current one serves a single site; with other sites in it the script stops and changes nothing.
set -eu
: "${SITE_ADDRESS:?set SITE_ADDRESS}"
WEB_ROOT=${WEB_ROOT:-/var/www/kidsvacation}
KEEP=${KEEP:-}
NARRATOR=${NARRATOR:-1}
FIX_SSH=${FIX_SSH:-0}
SRC=$(cd "$(dirname "$0")/../.." && pwd)
FIRST=$(echo "$SITE_ADDRESS" | cut -d, -f1 | tr -d ' ')
B=/var/backups/kidsvacation-$(date +%Y%m%d-%H%M%S)

[ -f "$SRC/site/index.html" ] && [ -f "$SRC/server/caddy/Caddyfile" ] || { echo "run it from a checkout of the repository"; exit 1; }
SITES=$(grep -cE '^[^#[:space:]{(][^{]*\{[[:space:]]*$' /etc/caddy/Caddyfile 2>/dev/null || echo 0)
[ "$SITES" -le 1 ] || { echo "/etc/caddy/Caddyfile serves $SITES sites: merge server/caddy/Caddyfile by hand. Nothing changed."; exit 1; }

# ---- backup ----
mkdir -p "$B"
[ -d "$WEB_ROOT" ] && tar czf "$B/www.tgz" -C "$(dirname "$WEB_ROOT")" "$(basename "$WEB_ROOT")"
for f in /etc/caddy/Caddyfile /opt/narrador/narrador.py /etc/systemd/system/narrador.service /etc/ssh/sshd_config; do
  [ -f "$f" ] && cp -a "$f" "$B/"
done
echo "backup: $B"

rollback() {
  echo "FAILED: $1 -> restoring $B"
  if [ -f "$B/www.tgz" ]; then rm -rf "$WEB_ROOT"; tar xzf "$B/www.tgz" -C "$(dirname "$WEB_ROOT")"; fi
  [ -f "$B/Caddyfile" ] && cp -a "$B/Caddyfile" /etc/caddy/Caddyfile
  [ -f "$B/narrador.py" ] && cp -a "$B/narrador.py" /opt/narrador/narrador.py
  [ -f "$B/narrador.service" ] && cp -a "$B/narrador.service" /etc/systemd/system/narrador.service
  systemctl daemon-reload; systemctl restart narrador 2>/dev/null || true; systemctl reload caddy || true
  exit 1
}

# ---- 1. site files (root-owned, read-only for the web server) ----
install -d -o root -g root -m 755 "$WEB_ROOT"
(cd "$SRC/site" && find . -type f) | while read -r f; do
  f=${f#./}
  case " $KEEP " in *" $f "*) continue ;; esac
  install -D -o root -g root -m 644 "$SRC/site/$f" "$WEB_ROOT/$f"
done
find "$WEB_ROOT" -type d -exec chmod 755 {} +

# ---- 2. narrator voice ----
if [ "$NARRATOR" = 1 ] && [ -d /opt/narrador ]; then
  install -m 644 "$SRC/server/narrador/narrador.py" /opt/narrador/narrador.py
  install -m 644 "$SRC/server/narrador/narrador.service" /etc/systemd/system/narrador.service
  systemctl daemon-reload
  systemctl restart narrador || rollback "narrador restart"
  for i in $(seq 1 90); do curl -fs http://127.0.0.1:8765/health >/dev/null && break; sleep 1; done
  curl -fs http://127.0.0.1:8765/health | grep -q pf_dora || rollback "narrador health"
fi

# ---- 3. Caddy: security headers, private files, addresses ----
TMP=$(mktemp)
sed -e "s#{\$SITE_ADDRESS:localhost}#$SITE_ADDRESS#" -e "s#{\$SITE_ROOT:/var/www/corrida}#$WEB_ROOT#" \
    -e "s#{\$LOG_FILE:/var/log/caddy/jogos.log}#/var/log/caddy/kidsvacation.log#" "$SRC/server/caddy/Caddyfile" > "$TMP"
install -d -o caddy -g caddy -m 750 /var/log/caddy
caddy validate --config "$TMP" --adapter caddyfile >/dev/null 2>&1 || rollback "caddy validate"
install -m 644 "$TMP" /etc/caddy/Caddyfile; rm -f "$TMP"
systemctl reload caddy || rollback "caddy reload"
sleep 3

# ---- 4. checks from outside ----
U=https://$FIRST
for i in $(seq 1 30); do curl -fsI "$U/" >/dev/null 2>&1 && break; sleep 2; done   # first certificate
curl -fsI "$U/luta/" | grep -qi content-security-policy || rollback "CSP header on $U"
curl -fs "$U/lab/" -o /dev/null || rollback "game page"
if [ "$NARRATOR" = 1 ] && [ -d /opt/narrador ]; then
  curl -fs "$U/tts/health" | grep -q pf_dora || rollback "/tts through Caddy"
fi
echo "POST /     -> $(curl -s -o /dev/null -w '%{http_code}' -X POST "$U/") (405 expected)"
echo "/.git/     -> $(curl -s -o /dev/null -w '%{http_code}' "$U/.git/config") (404 expected)"
for a in $(echo "$SITE_ADDRESS" | tr ',' ' '); do
  echo "$a -> $(curl -s -o /dev/null -w '%{http_code}' "https://$a/")"
done
systemd-analyze security narrador 2>/dev/null | tail -1 || true

# ---- 5. SSH: honour sshd_config.d (no root login, no passwords there) ----
if [ "$FIX_SSH" = 1 ]; then
  grep -qE '^Include /etc/ssh/sshd_config.d/\*\.conf' /etc/ssh/sshd_config || sed -i '1i Include /etc/ssh/sshd_config.d/*.conf' /etc/ssh/sshd_config
  if sshd -t; then systemctl reload ssh; sshd -T | grep -Ei '^(permitrootlogin|passwordauthentication) ';
  else cp -a "$B/sshd_config" /etc/ssh/sshd_config; echo "sshd -t failed: sshd_config restored"; fi
fi
echo "OK. Backup in $B"
