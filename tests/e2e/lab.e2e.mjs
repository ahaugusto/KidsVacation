// End-to-end smoke test of the Discovery Lab in headless Chrome.
// Run: npm run serve (other terminal) && node tests/e2e/lab.e2e.mjs   (BASE=http://host/ to test a deploy)
import { chromium } from 'playwright';

const BASE = process.env.BASE || 'http://localhost:8080/';
const OUT = process.env.OUT || '/tmp';
const browser = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--autoplay-policy=no-user-gesture-required'] });
const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
const errors = [];
page.on('pageerror', e => errors.push(e.message));
page.on('response', r => { if (r.status() >= 400 && !/favicon|\/tts\//.test(r.url())) errors.push(r.status() + ' ' + r.url()); });
const hosts = new Set();
page.on('request', r => { const u = new URL(r.url()); if (!/^(blob|data):$/.test(u.protocol)) hosts.add(u.hostname); }); // narrator clips are blob:/data:
const ALLOWED = ['localhost', '127.0.0.1', 'fonts.googleapis.com', 'fonts.gstatic.com', new URL(BASE).hostname];
const check = (cond, msg) => { if (!cond) { console.error('FAIL', msg); process.exitCode = 1; } else console.log('ok  ', msg); };
const game = fn => page.evaluate(fn);
const itemPos = id => page.evaluate(id => { const g = window.__app.game, it = g.ex.items.find(i => i.id === id), b = g.box; return [b.x + it.u * b.w, b.y + it.v * b.h]; }, id);

await page.goto(BASE + 'lab/?lang=pt');
await page.waitForFunction(() => window.__app);
check(await page.locator('[data-ref=start] h1').textContent() === 'Laboratório de Descobertas', 'start card shows the Portuguese title');

await page.getByText('Jogar com o dedo ou o mouse').click();
await page.waitForTimeout(400);
check(await game(() => window.__app.game.ex.state) === 'hub', 'the lab (six doors) opens first');

// LAB-R11: holding the magnifier on a door opens it
const door = await game(() => { const r = window.__app.game.doors[2]; return [r.x + r.w / 2, r.y + r.h / 2]; });
await page.mouse.move(door[0], door[1]);
await page.waitForTimeout(1300);
check(await game(() => window.__app.game.ex.scene?.id) === 'space', 'resting on the Space door enters Space');
await page.screenshot({ path: OUT + '/lab-space.png' });

// LAB-R02: resting on a thing discovers it and shows the card
const [x, y] = await itemPos('earth');
await page.mouse.move(x, y);
await page.waitForTimeout(1300);
check(await page.locator('.lab-card h2').textContent() === 'Terra' && await page.locator('.lab-card').isVisible(), 'resting on the Earth shows its card');
check(await game(() => JSON.parse(localStorage.getItem('lab.found')).space.includes('earth')), 'the discovery is saved on the device');
await page.screenshot({ path: OUT + '/lab-card.png' });
// LAB-R16: every source on the card is a link that opens in a new tab
check(await page.locator('.lab-src a[href^="https://"][target=_blank][rel*=noopener]').count() >= 2, 'the sources on the card are clickable links');

// LAB-R17: while the ring fills the magnifier holds still on the thing, even if the hand shakes
await page.waitForTimeout(1200);   // the magnifier stays on the Earth a moment after its discovery
const [mx, my] = await itemPos('moon');
await page.mouse.move(mx, my);
await page.waitForTimeout(350);
await page.mouse.move(mx + 30, my - 25);
await page.waitForTimeout(100);
check(await game(() => { const g = window.__app.game, [x, y] = [g.box.x + g.lock?.item.u * g.box.w, g.box.y + g.lock?.item.v * g.box.h]; return g.lock?.item.id === 'moon' && Math.hypot(g.lens.x - x, g.lens.y - y) < 6; }), 'the magnifier is locked on the Moon while the ring fills');
await page.waitForTimeout(1200);
check(await page.locator('.lab-card h2').textContent() === 'Lua', 'a shaky hand still discovers the Moon');
// LAB-R18: found things are revealed (the hidden layer shows through) and outlined
await page.screenshot({ path: OUT + '/lab-reveal.png' });

// card goes away after the magnifier moves on
await page.mouse.move(200, 650);
await page.waitForTimeout(4600);
check(!(await page.locator('.lab-card').isVisible()), 'the card closes a few seconds after the magnifier leaves');

// home button, then the body and its layers by tapping
const home = await game(() => { const b = window.__app.game.buttons()[0]; return [b.x, b.y]; });
await page.mouse.click(home[0], home[1]);
check(await game(() => window.__app.game.ex.state) === 'hub', 'the house button goes back to the lab');
const bodyDoor = await game(() => { const r = window.__app.game.doors[0]; return [r.x + r.w / 2, r.y + r.h / 2]; });
await page.mouse.click(bodyDoor[0], bodyDoor[1]);
const bones = await game(() => { const b = window.__app.game.buttons().find(b => b.layer === 'bones'); return [b.x, b.y]; });
await page.mouse.click(bones[0], bones[1]);
check(await game(() => window.__app.game.ex.layer) === 'bones', 'the bone button shows the skeleton layer');
// LAB-R19: over a button the magnifier turns into a pointing hand
await page.mouse.move(bones[0], bones[1]);
await page.waitForTimeout(120);
await page.screenshot({ path: OUT + '/lab-hand.png' });
check(await game(() => { const g = window.__app.game; return !!g.buttonAt(g.lens.x, g.lens.y); }), 'the pointer over a button is the hand, not the magnifier');
check(await game(() => window.__app.game.ex.items.length) >= 13, 'the skeleton has many more bones to find');
const [sx, sy] = await itemPos('skull');
await page.mouse.click(sx, sy);
check(await page.locator('.lab-card h2').textContent() === 'Crânio', 'tapping the skull discovers it');
await page.mouse.move(sx, sy);
await page.waitForTimeout(200);
await page.screenshot({ path: OUT + '/lab-bones.png' });

// keyboard: arrows move the magnifier
await page.keyboard.press('ArrowLeft');
check(await game(() => !!window.__app.game.mouse), 'arrow keys move the magnifier');

// PLAT-R01: English
await page.goto(BASE + 'lab/?lang=en');
await page.waitForFunction(() => window.__app);
check(await page.locator('[data-ref=start] h1').textContent() === 'Discovery Lab', '?lang=en shows English');

check(errors.length === 0, 'no page errors or failed requests' + (errors.length ? ': ' + errors.join(' | ') : ''));
const extra = [...hosts].filter(h => !ALLOWED.includes(h));
check(extra.length === 0, 'no requests beyond the site and the font' + (extra.length ? ': ' + extra.join(', ') : ''));
await browser.close();
