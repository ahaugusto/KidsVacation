// Security end-to-end check: every game page under the real web-server rules (server/caddy).
//   SITE_ADDRESS=:8090 SITE_ROOT=site LOG_FILE=/tmp/caddy.log caddy run --config server/caddy/Caddyfile
//   BASE=http://127.0.0.1:8090/ node tests/e2e/security.e2e.mjs
// Checks: security headers on pages, no Content-Security-Policy violation while each game
// starts with a (fake) camera, private files are not served, only GET/HEAD are answered.
// CDN_DIR (optional): a folder with npm packages (e.g. three-0.187.0/package) answered in place
// of cdn.jsdelivr.net, for machines that cannot reach the CDN. The page still sees the CDN origin.
import { chromium } from 'playwright';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';

const BASE = process.env.BASE || 'http://127.0.0.1:8090/';
const CDN_DIR = process.env.CDN_DIR;
const PAGES = ['', 'corrida/', 'letras/', 'chuva/', 'luta/', 'mergulho/', 'mundo/', 'lab/', 'personagem/'];
const check = (cond, msg) => { if (!cond) { console.error('FAIL', msg); process.exitCode = 1; } else console.log('ok  ', msg); };

// --- server rules (no browser) ---
const head = async p => fetch(BASE + p, { method: 'HEAD' });
const h = (await head('luta/')).headers;
check(/script-src 'self' 'wasm-unsafe-eval'/.test(h.get('content-security-policy') || ''), 'v2 pages get the strict CSP');
check(/unsafe-inline/.test((await head('corrida/')).headers.get('content-security-policy') || ''), 'v1 pages keep inline scripts allowed');
check(h.get('x-frame-options') === 'DENY' && h.get('x-content-type-options') === 'nosniff', 'no framing, no sniffing');
check(/camera=\(self\)/.test(h.get('permissions-policy') || '') && /microphone=\(\)/.test(h.get('permissions-policy') || ''), 'camera only for this site, no microphone');
check(!h.get('server'), 'Server header removed');
for (const p of ['.git/config', '.env', 'x.bak', 'backup.tgz', 'server/narrador/narrador.py', 'install.sh', 'README.md']) {
  check((await head(p)).status === 404, `private file not served: /${p}`);
}
check((await fetch(BASE, { method: 'POST', body: 'x' })).status === 405, 'POST refused');
check((await fetch(BASE + 'shared/')).status === 404, 'no folder listing');

// --- pages in Chrome with a fake camera ---
const browser = await chromium.launch({
  executablePath: process.env.CHROME || '/usr/bin/google-chrome',
  args: ['--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream', '--autoplay-policy=no-user-gesture-required'],
});
const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 }, permissions: ['camera'] });
if (CDN_DIR) {
  await ctx.route('https://cdn.jsdelivr.net/npm/**', async route => {
    const m = new URL(route.request().url()).pathname.match(/^\/npm\/((?:@[^/]+\/)?[^@/]+)@([^/]+)\/(.*)$/);
    if (!m) return route.abort();
    const dir = `${m[1].replace('@', '').replace('/', '-')}-${m[2]}`;
    try {
      const file = join(CDN_DIR, dir, 'package', m[3]);
      // jsDelivr minifies on the fly (x.min.js); npm packages may only hold x.js.
      const body = await readFile(file).catch(() => readFile(file.replace(/\.min\.js$/, '.js')));
      const type = m[3].endsWith('.wasm') ? 'application/wasm' : 'text/javascript';
      return route.fulfill({ status: 200, body, headers: { 'content-type': type, 'access-control-allow-origin': '*' } });
    } catch { return route.fulfill({ status: 404, body: '' }); }
  });
}
for (const p of PAGES) {
  const page = await ctx.newPage();
  const bad = [];
  page.on('console', m => { if (/Content.Security.Policy|Refused to/i.test(m.text())) bad.push(m.text().slice(0, 200)); });
  page.on('pageerror', e => bad.push('pageerror ' + e.message.slice(0, 200)));
  await page.addInitScript(() => document.addEventListener('securitypolicyviolation', e => console.error(`Content-Security-Policy violation ${e.violatedDirective} ${e.blockedURI}`)));
  await page.goto(BASE + p + '?lang=pt', { waitUntil: 'load' });
  await page.waitForTimeout(1200);
  // Start the camera (fake device) so MediaPipe loads, then give MediaPipe time to load.
  const start = page.locator('button:visible', { hasText: /Ligar a câmera|Turn on the camera/i }).first();
  if (await start.count()) { await start.click({ timeout: 2000 }).catch(() => {}); await page.waitForTimeout(8000); }
  check(!bad.length, `/${p} runs with no CSP violation or page error ${bad.length ? JSON.stringify(bad) : ''}`);
  await page.close();
}
await browser.close();
