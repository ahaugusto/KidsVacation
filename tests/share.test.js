// Every page needs a tab icon and a link preview (LinkedIn, WhatsApp) with files that exist.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, existsSync, statSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const SITE = join(dirname(fileURLToPath(import.meta.url)), '../site');
const ORIGIN = 'https://kidsvacation.augustobrasil.com/';
const pages = ['', ...readdirSync(SITE).filter(d => existsSync(join(SITE, d, 'index.html')))];
const og = (html, p) => html.match(new RegExp(`<meta property="og:${p}" content="([^"]+)">`))?.[1];

for (const dir of pages) test(`share preview and icons: /${dir}`, () => {
  const html = readFileSync(join(SITE, dir, 'index.html'), 'utf8');
  assert.ok(og(html, 'title') && og(html, 'description'));
  assert.equal(og(html, 'url'), ORIGIN + (dir && dir + '/'));
  const image = og(html, 'image');
  assert.ok(image.startsWith(ORIGIN), 'absolute https address');
  assert.ok(statSync(join(SITE, image.slice(ORIGIN.length))).size < 5e6, 'LinkedIn accepts up to 5 MB');
  const icons = [...html.matchAll(/<link rel="(?:icon|apple-touch-icon)" href="([^"]+)"/g)].map(m => m[1]);
  assert.equal(icons.length, 3);
  for (const i of icons) assert.ok(existsSync(join(SITE, dir, i)), i);
});
