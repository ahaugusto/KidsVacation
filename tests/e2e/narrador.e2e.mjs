// End-to-end test of the natural narrator voice in headless Chrome.
// Run the voice server with the site:  python3 server/narrador/narrador.py --static site
// then: BASE=http://127.0.0.1:8765/ node tests/e2e/narrador.e2e.mjs
import { chromium } from 'playwright';

const BASE = process.env.BASE || 'http://127.0.0.1:8765/';
const browser = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--autoplay-policy=no-user-gesture-required'] });
const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
const errors = [], tts = [];
page.on('pageerror', e => errors.push(e.message));
page.on('response', r => { if (/\/tts\/say/.test(r.url())) tts.push([r.status(), r.headers()['content-type'], decodeURIComponent(r.url().split('&t=')[1])]); else if (r.status() >= 400 && !/favicon/.test(r.url())) errors.push(r.status() + ' ' + r.url()); });
const check = (cond, msg) => { if (!cond) { console.error('FAIL', msg); process.exitCode = 1; } else console.log('ok  ', msg); };

await page.goto(BASE + 'mundo/?lang=pt');
await page.waitForFunction(() => window.__app);
await page.evaluate(() => { localStorage.clear(); });
await page.reload(); await page.waitForFunction(() => window.__app);
const n = () => page.evaluate(() => { const n = window.__app.narrator; return { server: n.server, chosen: n.chosen()?.name, speaking: n.speaking }; });
await page.waitForFunction(() => window.__app.narrator.server !== null);
const s = await n();
check(s.server === true, 'page finds the voice server');
check(s.chosen === 'Dora (natural)', 'natural Portuguese voice is the default');
const opts = await page.$$eval('select[data-ref=voice] option', os => os.map(o => o.textContent));
check(opts.some(o => /Dora \(natural\)/.test(o)), 'voice menu lists the natural voices');

await page.evaluate(() => window.__app.narrator.say('Olá, Rael! Vamos viajar pelo mundo? Escolha um país no mapa.'));
await page.waitForTimeout(300);
check((await n()).speaking, 'narrator is speaking');
await page.waitForFunction(() => !window.__app.narrator.speaking, null, { timeout: 30000 });
const mine = tts.filter(([, , t]) => /Rael|Escolha/.test(t));
check(mine.length === 2 && mine.every(([c, t]) => c === 200 && t === 'audio/mpeg'), `each sentence came back as MP3 (${JSON.stringify(mine)})`);
// A cold sentence may fall back to the browser voice; once rendered it is served from the cache.
await page.evaluate(() => window.__app.narrator.say('Olá, Rael! Vamos viajar pelo mundo? Escolha um país no mapa.'));
await page.waitForFunction(() => !window.__app.narrator.speaking, null, { timeout: 30000 });
check(await page.evaluate(() => window.__app.narrator.fails) === 0, 'the second time it plays from the cache, no fallback');

await page.goto(BASE + 'mundo/?lang=en');
await page.waitForFunction(() => window.__app && window.__app.narrator.server !== null);
check((await n()).chosen === 'Heart (natural)', 'natural English voice in English');

check(!errors.length, 'no page errors ' + JSON.stringify(errors));
await browser.close();
