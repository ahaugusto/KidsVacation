// End-to-end smoke test of the world trip page in headless Chrome.
// Run: npm run serve (other terminal) && node tests/e2e/mundo.e2e.mjs   (or BASE=http://host/ ...)
import { chromium } from 'playwright';

const BASE = process.env.BASE || 'http://localhost:8080/';
const OUT = process.env.OUT || '/tmp';
const browser = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--autoplay-policy=no-user-gesture-required'] });
const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
const errors = [];
page.on('pageerror', e => errors.push(e.message));
page.on('response', r => { if (r.status() >= 400 && !/favicon/.test(r.url())) errors.push(r.status() + ' ' + r.url()); });
const check = (cond, msg) => { if (!cond) { console.error('FAIL', msg); process.exitCode = 1; } else console.log('ok  ', msg); };
const game = fn => page.evaluate(fn);
const holdHand = async (x, y, ms) => {
  await page.evaluate(([x, y]) => { window.__hand = setInterval(() => window.__app.pointers.see('R', x, y), 40); }, [x, y]);
  await page.waitForTimeout(ms);
  await page.evaluate(() => clearInterval(window.__hand));
};

await page.goto(BASE + 'mundo/?lang=pt');
await page.waitForFunction(() => window.__app);
await page.evaluate(() => localStorage.clear());
await page.reload(); await page.waitForFunction(() => window.__app);
check(await page.locator('[data-ref=start] h1').textContent() === 'Volta ao Mundo', 'start card shows the Portuguese title');
await page.selectOption('select[data-setting=play]', 'quest');
await page.getByText('Jogar com o dedo ou o mouse').click();
await page.waitForTimeout(3500);
let st = await game(() => { const j = window.__app.game.journey; return { scene: j.scene, here: j.here?.id, target: j.missionTarget?.id }; });
check(st.scene === 'map' && st.here === 'BR', 'starts on the map in Brazil, without going in by itself');
check(!!st.target, 'mission mode gives a target: ' + st.target);
await page.screenshot({ path: OUT + '/mundo-map.png' });

const before = await game(() => window.__app.game.p.x);
await page.keyboard.down('ArrowRight'); await page.waitForTimeout(1200); await page.keyboard.up('ArrowRight');
check(await game(() => window.__app.game.p.x) > before + 0.1, 'arrow keys walk east');

// a raised hand to the left of the middle is a joystick
await page.evaluate(() => { const a = window.__app; a.ctrl = 'cam'; a.settings.set('mode', 'hands'); });
const x0 = await game(() => window.__app.game.p.x);
await holdHand(150, 360, 1200);
check(await game(() => window.__app.game.p.x) < x0 - 0.1, 'a hand on the left walks west');

// go to the mission's country and stand still
await page.waitForTimeout(600); // the hand is gone and the explorer stops
await game(() => { const g = window.__app.game, t = g.journey.missionTarget; [g.p.x, g.p.y] = t.label; g.p.vx = g.p.vy = 0; g.journey.armed = true; });
await page.waitForTimeout(2400);
st = await game(() => ({ scene: window.__app.game.journey.scene, stars: window.__app.game.journey.stars }));
check(st.scene === 'visit' && st.stars === 1, 'standing on the target goes in and completes the mission');
const bubbles = await game(() => window.__app.game.visit.bubbles.map(b => [b.x, b.y]));
for (const [x, y] of bubbles) await holdHand(x, y, 1000);
await page.waitForTimeout(800);
check(await game(() => window.__app.game.journey.stamps.size) === 1, 'holding the hand over every bubble stamps the passport');
check(/1 país/.test(await page.locator('[data-hud=passport]').textContent()), 'HUD counts the stamp');
await page.screenshot({ path: OUT + '/mundo-visit.png' });

const exit = await game(() => { const b = window.__app.game.visit.exitB; return [b.x, b.y]; });
await holdHand(exit[0], exit[1], 1500);
st = await game(() => ({ scene: window.__app.game.journey.scene, next: window.__app.game.journey.missionTarget?.id }));
check(st.scene === 'map' && !!st.next, 'the plane bubble goes back to the map and a new mission starts');

await page.setViewportSize({ width: 412, height: 860 }); await page.waitForTimeout(400);
await page.screenshot({ path: OUT + '/mundo-phone.png' });
check(errors.length === 0, 'no page errors' + (errors.length ? ': ' + errors.join(' | ') : ''));
await browser.close();
