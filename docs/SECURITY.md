# Security

KidsVacation is a public, static site of browser games plus one small server process (the
narrator voice). This page records what was audited, the guardrails in the code and the
server configuration, and how to check them before publishing.

## What runs where

| Part | Exposure | Notes |
|---|---|---|
| `site/` (HTML, ES modules, images) | Public, read-only, served by Caddy | No accounts, no forms, no cookies, no analytics. Nothing is uploaded. |
| Camera frames | Never leave the device | MediaPipe runs in the browser (WebAssembly). Only the page's own origin may use the camera. |
| Player name and character | `localStorage` on the device | Never sent to the server. |
| `server/narrador/` (Kokoro TTS) | Public through `/tts/` only, listens on 127.0.0.1 | The only CPU-heavy endpoint, so it carries most of the guardrails. |
| Third parties | jsDelivr (pinned MediaPipe 1.2.3 and three.js 0.187.0), Google model storage, Google Fonts | Allowed by the CSP, nothing else is. |

## Audit (2026-12-18)

| # | Finding | Risk | Fix |
|---|---|---|---|
| 1 | No Content-Security-Policy or other security headers in the web-server config kept in the repo | XSS impact, clickjacking, camera use by framing pages | `server/caddy/Caddyfile`: strict CSP for v2 games, HSTS, `X-Frame-Options: DENY`, `Permissions-Policy` (camera self only, microphone and others off), `nosniff`, `no-referrer`, COOP |
| 2 | v1 single-file games (hub, corrida, letras, chuva) keep their code inline | CSP must allow `'unsafe-inline'` scripts on those four pages | Allowed only on those paths; the rest of the site has no inline scripts. Removing it is part of their v2 migration |
| 3 | Narrator: per-visitor limit only by full IP | An IPv6 client can rotate inside its /64; many clients together could keep the CPU at 100 % | IPv6 grouped by /64; site-wide limit of new renders (`--global-rate`) |
| 4 | Narrator: unlimited threads, no socket timeout | Slow or flooding clients pile up threads and memory | At most `--max-clients` requests at once (503 beyond), 15 s socket timeout, daemon threads |
| 5 | Narrator: `HEAD` fell through to the static file handler | Revealed whether files exist in the service folder | `HEAD` uses the same routes as `GET`; folder listing disabled |
| 6 | Narrator: `Server` header named the Python version | Fingerprinting | Header is just `narrador` |
| 7 | Narrator: control and bidi characters reached the speech engine | Odd input to espeak, cache keys that look equal | Stripped before validation |
| 8 | systemd unit had basic sandboxing only | A bug in the TTS stack could reach more of the system | Capabilities dropped, kernel/devices/proc protected, local network only (`IPAddressAllow=localhost`), syscall filter, CPU 200 %, tasks 128 |
| 9 | Player name went into `innerHTML` through translations | Self-XSS only (the name is typed on the same device and `<`/`>` were already stripped) | `I18n.html()` escapes the name; markup stays only in the translations |
| 10 | Web server served any file in the site folder | A backup, archive, `.git` or script copied there would be public | Dotfiles, backups, archives, scripts, `*.md` and `/server/` answer 404 |
| 11 | No request limits on the static site | Large bodies, slow headers | Only GET/HEAD (405 otherwise), 1 KB bodies, 16 KB headers, read timeouts |
| 12 | `__pycache__` in the server folder | Noise in a public repo | Ignored in `.gitignore` |

Not found: secrets, keys or server addresses in the repository; `eval`/`new Function`;
URL parameters written into the page (`?lang=` is whitelisted, `?back=` accepts only
same-site relative paths).

## Guardrails to keep

- Never write user text with `innerHTML`; use `textContent`, or `I18n.html()` for translations.
- New third-party code must be pinned to an exact version and added to the CSP on purpose.
- The site folder holds only what should be public. Backups go to `/var/backups`, never `/var/www`.
- Every new server endpoint gets input limits, a rate limit and a test in `tests/narrador_server_test.py`.
- Keep server addresses, user names and keys out of this repository.

## Checking before publishing

```sh
npm test && npm run lint && npm run test:server
SITE_ADDRESS=:8090 SITE_ROOT=site LOG_FILE=/tmp/caddy.log caddy run --config server/caddy/Caddyfile &
BASE=http://127.0.0.1:8090/ npm run e2e:security     # headers, private files, CSP while each game starts the camera
```

On the server: `systemd-analyze security narrador` (exposure score), `ss -tlnp` (only 22, 80,
443 public; the voice on 127.0.0.1), and an external header check such as
`curl -sI https://<your-site>/luta/`.

## Known limits

- jsDelivr modules are loaded with dynamic `import()`, which cannot carry Subresource
  Integrity; versions are pinned instead. Self-hosting MediaPipe and three.js under `site/vendor/`
  would remove the dependency on the CDN.
- The MediaPipe model URLs use Google's `latest` path.
- Rate limits live in the narrator process; Caddy has no rate limiter without a plugin.
- Operating-system hardening (SSH keys only, firewall, fail2ban, automatic updates) is a
  server task and is not covered by the repository.
