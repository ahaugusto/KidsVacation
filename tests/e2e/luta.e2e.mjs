// End-to-end smoke test of the math robot page in headless Chrome.
// Run: npm run serve (other terminal) && npm run e2e   (or BASE=http://host/ node tests/e2e/luta.e2e.mjs)
import { chromium } from 'playwright';

const BASE = process.env.BASE || 'http://localhost:8080/';
const OUT = process.env.OUT || '/tmp';
const browser = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--autoplay-policy=no-user-gesture-required'] });
const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
const errors = [];
page.on('pageerror', e => errors.push(e.message));
page.on('response', r => { if (r.status() >= 400 && !/favicon/.test(r.url())) errors.push(r.status() + ' ' + r.url()); });
const hosts = new Set();
page.on('request', r => { const u = new URL(r.url()); if (!/^(blob|data):$/.test(u.protocol)) hosts.add(u.hostname); }); // narrator clips are blob:/data:
const ALLOWED = ['localhost', '127.0.0.1', 'fonts.googleapis.com', 'fonts.gstatic.com', 'cdn.jsdelivr.net', 'storage.googleapis.com', new URL(BASE).hostname];
const check = (cond, msg) => { if (!cond) { console.error('FAIL', msg); process.exitCode = 1; } else console.log('ok  ', msg); };
const state = () => page.evaluate(() => { const m = window.__app.game.match; return { s: m.state, score: m.score, lives: m.lives, q: m.q, g: window.__app.game.gauntlets.list.map(g => ({ x: g.x, y: g.y, val: g.val, btn: !!g.btn, out: g.out })) }; });
const tapGauntlet = async pred => { const st = await state(); const g = st.g.find(pred); await page.mouse.click(g.x, g.y); return g; };

await page.goto(BASE + 'luta/?lang=pt');
await page.waitForFunction(() => window.__app);
check(await page.locator('[data-ref=start] h1').textContent() === 'Robô da Matemática', 'start card shows the Portuguese title');
check(await page.locator('.snd.spk').isVisible() && await page.locator('.snd.mus').isVisible(), 'narration and music buttons visible (PLAT-R16)');
check(await page.locator('a.home').isVisible() && await page.locator('a.home').getAttribute('href') === '../', 'menu button (🏠) visible and points to the games menu (PLAT-R15)');
await page.screenshot({ path: OUT + '/luta-start.png' });

await page.getByText('Jogar com o dedo ou o mouse').click();
await page.waitForTimeout(900);
let st = await state();
check(st.s === 'ready' && st.g.filter(g => g.btn).length === 2, 'ready: two GO gauntlets');
await page.screenshot({ path: OUT + '/luta-ready.png' });

await tapGauntlet(g => g.btn);
await page.waitForFunction(() => window.__app.game.match.state === 'play', null, { timeout: 5000 });
await page.waitForTimeout(800);
st = await state();
check(st.g.length === 2 && st.q, `question shown: ${st.q.a} ${st.q.op} ${st.q.b}`);
await page.screenshot({ path: OUT + '/luta-play.png' });

await tapGauntlet(g => g.val === st.q.ans);
st = await state();
check(st.score === 1 && st.s === 'resolve', 'right answer scores and breaks a part');
await page.waitForTimeout(300);
await page.screenshot({ path: OUT + '/luta-hit.png' });

// camera-style punch: drive a wrist pointer through the PointerSet, as the tracker would
await page.waitForFunction(() => window.__app.game.match.state === 'play', null, { timeout: 5000 });
await page.waitForTimeout(800);
st = await state();
const right = st.g.find(g => g.val === st.q.ans);
await page.evaluate(async ({ x, y }) => {
  const ps = window.__app.pointers, W = innerWidth, H = innerHeight;
  for (let i = 0; i < 20; i++) { ps.see('L', W / 2, H * 0.8); await new Promise(r => setTimeout(r, 16)); }
  for (let i = 0; i < 40; i++) { ps.see('L', x, y); await new Promise(r => setTimeout(r, 16)); }
}, right);
st = await state();
check(st.score === 2, 'a wrist pointer punch counts (re-arm rule respected)');
await page.waitForTimeout(600); // let the simulated wrist expire, like a hand leaving the camera

// pause / resume
await page.keyboard.press('p');
check(await page.locator('[data-ref=pause]').isVisible(), 'P opens the pause panel');
await page.keyboard.press('p');
check(!(await page.locator('[data-ref=pause]').isVisible()), 'P resumes');

// language switch while playing restarts on the GO screen in English
await page.locator('[data-ref=gear]').click();
await page.locator('[data-lang=en]').click();
await page.locator('[data-ref=start]').click({ position: { x: 5, y: 5 } });
await page.waitForTimeout(600);
st = await state();
const h1 = await page.locator('[data-ref=start] h1').textContent(); check(st.s === 'ready' && h1 === 'Math Robot', 'switching to English restarts at GO (' + st.s + ', ' + h1 + ')');

// player name: typed on the games page, used by every game; without it the phrase loses its comma
await page.goto(BASE + '?lang=pt');
check((await page.locator('.sub').textContent()).startsWith('Oi! Escolha'), 'hub without a name: "Oi! Escolha um jogo..."');
check((await page.locator('#meEdit').textContent()).startsWith('Criar meu personagem'), 'AV-R07 hub invites to create a character');
// AV: character creator. The name and character made there are used by every game.
await page.locator('#me').click();
await page.waitForFunction(() => window.__creator);
await page.locator('.tabs button', { hasText: 'Quem' }).click();
await page.locator('.tile', { hasText: 'Menina' }).click();
await page.locator('.tabs button', { hasText: 'Cabelo' }).click();
await page.locator('.tile', { hasText: 'Tranças' }).click();
await page.locator('.tabs button', { hasText: 'Acessibilidade' }).click();
await page.locator('.tile', { hasText: 'Cadeira de rodas' }).click();
await page.locator('#name').fill('Bia');
await page.locator('#ready').click();
await page.waitForURL(u => !String(u).includes('personagem'), { timeout: 5000 });
const av = await page.evaluate(() => JSON.parse(localStorage.getItem('jogos.avatar')));
check(av.body === 'girl' && av.hair === 'braids' && av.mobility === 'wheelchair', 'AV-R04 the creator saves the character in jogos.avatar');
check((await page.locator('#meName').textContent()) === 'Bia' && (await page.locator('#meEdit').textContent()).startsWith('Trocar'), 'AV-R07 back on the hub with name and face');
check((await page.locator('.sub').textContent()).startsWith('Oi, Bia!') && (await page.locator('[data-i=g1]').textContent()) === 'Corre, Bia!', 'hub with a name: "Oi, Bia!" and "Corre, Bia!"');
await page.goto(BASE + 'luta/?lang=pt');
await page.waitForFunction(() => window.__app);
check((await page.evaluate(() => window.__app.i18n.t('praise'))).includes('Boa, Bia!'), 'the math robot praises with the name');
check((await page.locator('[data-ref=whoName]').textContent()) === 'Bia', 'AV-R08 the game start card shows the player');
await page.screenshot({ path: OUT + '/luta-start-avatar.png' });
for (const g of ['corrida', 'letras', 'chuva']) {
  await page.goto(BASE + g + '/?lang=pt'); await page.waitForTimeout(700);
  check(!(await page.evaluate(() => document.body.innerText)).includes('{name}'), g + ' (v1) shows no raw {name}');
}
check([...hosts].every(h => ALLOWED.includes(h)), 'PLAT-R12: no requests outside the site, the font and MediaPipe (' + [...hosts].join(', ') + ')');
check(errors.length === 0, 'no page errors' + (errors.length ? ': ' + errors.join(' | ') : ''));
await browser.close();
