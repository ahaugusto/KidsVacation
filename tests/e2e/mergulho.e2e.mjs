// End-to-end smoke test of the diving game in headless Chrome.
// Run: npm run serve (other terminal) && node tests/e2e/mergulho.e2e.mjs
import { chromium } from 'playwright';

const BASE = process.env.BASE || 'http://localhost:8080/';
const OUT = process.env.OUT || '/tmp';
const browser = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--autoplay-policy=no-user-gesture-required'] });
const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
const errors = [];
page.on('pageerror', e => errors.push(e.message));
page.on('response', r => { if (r.status() >= 400 && !/favicon/.test(r.url())) errors.push(r.status() + ' ' + r.url()); });
const check = (cond, msg) => { if (!cond) { console.error('FAIL', msg); process.exitCode = 1; } else console.log('ok  ', msg); };
const st = () => page.evaluate(() => { const g = window.__app.game, d = g.dive; return { s: d.state, mode: d.diver.mode, needed: d.needed, canoe: d.canoe.join(''), word: d.entry?.word, lives: d.lives, score: d.score, blocks: d.blocks.map(b => ({ l: b.letter, x: g.L.sx(b.x), y: g.L.sy(b.y) })), go: !!g.go }; });
const toScreen = (x, y) => page.evaluate(([x, y]) => { const L = window.__app.game.L; return [L.sx(x), L.sy(y)]; }, [x, y]);
const shot = n => page.screenshot({ path: `${OUT}/mergulho-${n}.png` });

await page.goto(BASE + 'mergulho/?lang=pt');
await page.waitForFunction(() => window.__app);
check(await page.locator('[data-ref=start] h1').textContent() === 'Mergulho das Letras', 'start card shows the Portuguese title');
await shot('start');
await page.getByText('Jogar com o dedo ou o mouse').click();
await page.waitForTimeout(700);
check((await st()).go, 'ready: GO bubbles');
await shot('ready');
const [gx, gy] = await toScreen(5.2, 5.4);
await page.mouse.click(gx, gy);
await page.waitForFunction(() => window.__app.game.dive.state === 'play', null, { timeout: 5000 });
let s = await st();
check(s.mode === 'surface' && s.word && s.needed === s.word[0], `play: word ${s.word}, needs ${s.needed}`);
await shot('play');
// keep the shark far away while the test swims
await page.evaluate(() => (window.__park = setInterval(() => { for (const k of window.__app.game.dive.sharks) { k.x = 0.7; k.dir = -1; k.y = 8; k.turnIn = 99; } }, 30)));
await page.evaluate(() => { for (const b of window.__app.game.dive.blocks) b.vx = 0; });
for (let i = 0; i < 2; i++) {
  s = await st();
  const b = s.blocks.find(x => x.l === s.needed);
  await page.mouse.click(b.x, b.y);
  await page.waitForTimeout(250);
  if (i === 0) await shot('dive');
  for (let k = 0; k < 40 && (await st()).mode === 'dive'; k++) { const c = (await st()).blocks.find(x => x.l === s.needed); if (c) await page.mouse.move(c.x, c.y); await page.waitForTimeout(100); }
  if (i === 0) await shot('carry');
  await page.waitForFunction(() => window.__app.game.dive.diver.mode === 'surface', null, { timeout: 8000 });
  await page.waitForTimeout(300);
}
s = await st();
check(s.canoe === s.word.slice(0, 2), `two letters in the canoe: ${s.canoe}`);
await shot('canoe');
// shark bite animation
await page.evaluate(() => { clearInterval(window.__park); window.__app.game.dive.dive(); });
await page.waitForTimeout(100);
await page.evaluate(() => { const d = window.__app.game.dive, k = d.sharks[0]; d.diver.grace = 0; for (const o of d.sharks.slice(1)) o.x = 15; k.x = d.diver.x - 1.1; k.y = d.diver.y; k.dir = 1; });
await page.waitForFunction(() => window.__app.game.dive.state === 'eaten', null, { timeout: 3000 }).catch(() => {});
s = await st();
check(s.s === 'eaten' && s.lives === 2, 'the shark swallows the diver (-1 heart)');
let waited = 0;
for (const ms of [250, 550, 1300, 2150]) { await page.waitForTimeout(ms - waited); waited = ms; await shot('eaten-' + ms); }
await page.waitForFunction(() => window.__app.game.dive.state === 'play', null, { timeout: 5000 });
check(true, 'respawn after the bite');
// breath sensor drives the dive in camera mode: simulate face samples
const dived = await page.evaluate(async () => {
  const g = window.__app.game; g.ctx.controller = () => 'cam'; g.ctx.settings.set('breath', 'face');
  const feed = (jaw, ms) => new Promise(r => { const t0 = performance.now(); const id = setInterval(() => { g.onTrack({ extra: { face: { jaw, puff: 0, mouth: [] } } }); if (performance.now() - t0 > ms) { clearInterval(id); r(); } }, 30); });
  await feed(0.7, 1400); await feed(0.02, 500);
  return g.dive.diver.mode;
});
check(dived !== 'surface', 'face: deep breath then closed mouth = dive');
await page.keyboard.press('p');
check(await page.locator('[data-ref=pause]').isVisible(), 'P opens the pause panel');
await page.keyboard.press('p');
await page.goto(BASE + 'mergulho/?lang=en');
await page.waitForFunction(() => window.__app);
check(await page.locator('[data-ref=start] h1').textContent() === 'Letter Dive', 'English title with ?lang=en');
check(!errors.length, 'no page errors: ' + errors.join(' | '));
await browser.close();
