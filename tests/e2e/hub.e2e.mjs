// End-to-end check of the author's credits on the games page and of the player's name in the titles.
// Run: npm run serve (other terminal) && node tests/e2e/hub.e2e.mjs   (BASE=http://host/ to test a deploy)
import { chromium } from 'playwright';

const BASE = process.env.BASE || 'http://localhost:8080/';
const OUT = process.env.OUT || '/tmp';
const browser = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome' });
const check = (cond, msg) => { if (!cond) { console.error('FAIL', msg); process.exitCode = 1; } else console.log('ok  ', msg); };

for (const [device, width, height] of [['desktop', 1280, 800], ['phone', 360, 740]]) {
  const page = await browser.newPage({ viewport: { width, height } });
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.goto(BASE + '?lang=pt', { waitUntil: 'domcontentloaded' });
  const author = page.locator('footer.author');
  check(await author.locator('h2').textContent() === 'Quem criou', device + ': credits in Portuguese');
  const links = await author.locator('a').evaluateAll(els => els.map(a => ({ href: a.href, newTab: a.target === '_blank' && a.relList.contains('noopener'), h: a.getBoundingClientRect().height })));
  check(links[0].href === 'https://augustobrasil.com/', device + ': the portfolio is the first link');
  check(links.length === 5 && links.every(l => l.newTab || l.href.startsWith('mailto:')), device + ': outside links open in a new tab');
  check(links.every(l => l.h >= 44), device + ': links are big enough to tap');
  check(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), device + ': no sideways scroll');
  await author.scrollIntoViewIfNeeded();
  await page.screenshot({ path: `${OUT}/hub-${device}.png` });
  await page.locator('[data-lang=en]').click();
  check(await author.locator('h2').textContent() === 'Created by' && await author.locator('nav').getAttribute('aria-label') === 'Contact the creator', device + ': credits in English');
  check(errors.length === 0, device + ': no page errors ' + errors.join('; '));
  await page.close();
}

// The runner's title uses the name typed on this device, never a fixed one
const run = await browser.newPage();
await run.goto(BASE + 'corrida/?lang=pt', { waitUntil: 'domcontentloaded' });
await run.waitForFunction(() => document.querySelector('h1[data-i=title]').textContent === 'Corre!');
check(await run.title() === 'Corre!', 'runner: no name until one is typed');
for (const [name, lang, title] of [['Bia', 'pt', 'Corre, Bia!'], ['Bia', 'en', 'Run, Bia!'], ['<img src=x>', 'pt', 'Corre, img src=x!']]) {
  await run.evaluate(n => localStorage.setItem('jogos.player', JSON.stringify(n)), name);
  await run.goto(BASE + 'corrida/?lang=' + lang, { waitUntil: 'domcontentloaded' });
  await run.waitForFunction(() => document.querySelector('h1[data-i=title]').textContent.includes(','));
  check(await run.locator('h1[data-i=title]').textContent() === title && await run.locator('h1[data-i=title] img').count() === 0, 'runner: title is ' + title);
}
for (const game of ['letras', 'chuva']) {
  await run.goto(BASE + game + '/?lang=pt', { waitUntil: 'domcontentloaded' });
  await run.waitForFunction(() => document.getElementById('sWords')?.placeholder);
  check(!/\brael\b/i.test(await run.content()), game + ': no fixed name in the page');
}
await browser.close();
