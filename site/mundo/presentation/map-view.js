// Draws the world map seen through a moving camera: ocean, waves, coasts, countries,
// landmarks, names, the highlighted country, and a mini-map of the whole world.
// Shapes are Path2D objects in map units built once; each frame only sets the camera transform.
import { TAU } from '../../shared/core/math.js';
import { FONT } from '../../shared/render/draw.js';
import { createRng } from '../../shared/core/random.js';
import { ATLAS } from '../data/atlas.js';
import { MAP, edgeX, project } from '../domain/geo.js';

// One family of colours per continent; each country gets a shade of it.
const PALETTE = {
  na: ['#f4a261', '#e9c46a', '#f6bd60', '#f28482', '#f7d08a'],
  sa: ['#90be6d', '#43aa8b', '#a7c957', '#6a994e', '#b5e48c'],
  eu: ['#a28bd4', '#cdb4db', '#b8a1e3', '#9d8df1', '#c3aed6'],
  af: ['#f9c74f', '#f8961e', '#e9a03b', '#f3b562', '#ffcb69'],
  as: ['#f07167', '#ef8a62', '#e5989b', '#f4978e', '#fb8f67'],
  oc: ['#4cc9f0', '#56cfe1', '#64dfdf', '#48bfe3', '#72efdd'],
  an: ['#f1faff', '#e3f2fd', '#edf6f9']
};
const hash = s => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) | 0, 7);

function ringsPath(rings) {
  const p = new Path2D();
  for (const r of rings) { p.moveTo(r[0], r[1]); for (let i = 2; i < r.length; i += 2) p.lineTo(r[i], r[i + 1]); p.closePath(); }
  return p;
}

function outlinePath() {
  const p = new Path2D();
  for (let lat = 90; lat >= -90; lat -= 2) { const [x, y] = project(180, lat); lat === 90 ? p.moveTo(x, y) : p.lineTo(x, y); }
  for (let lat = -90; lat <= 90; lat += 2) { const [x, y] = project(-180, lat); p.lineTo(x, y); }
  p.closePath(); return p;
}

function graticule() {
  const p = new Path2D();
  for (let lon = -180; lon <= 180; lon += 30) for (let lat = -90; lat <= 90; lat += 3) { const [x, y] = project(lon, lat); lat === -90 ? p.moveTo(x, y) : p.lineTo(x, y); }
  for (let lat = -60; lat <= 60; lat += 30) for (let lon = -180; lon <= 180; lon += 3) { const [x, y] = project(lon, lat); lon === -180 ? p.moveTo(x, y) : p.lineTo(x, y); }
  return p;
}

const OCEAN_LABELS = [['pac', -150, 5], ['pac', 165, 20], ['atl', -35, 25], ['atl', -18, -25], ['ind', 75, -20], ['arc', 0, 82], ['sou', 40, -62]];

export class MapView {
  constructor(countries) {
    this.countries = countries;
    for (const c of countries) {
      c.path = ringsPath(c.rings);
      const pal = PALETTE[c.cont] || PALETTE.oc; c.color = pal[Math.abs(hash(c.id)) % pal.length];
      c.rich = !!ATLAS[c.id];
      if (c.rich) c.icon = ATLAS[c.id].f.find(f => f[0] === 'place')?.[1] || '⭐';
    }
    this.land = new Path2D(); for (const c of countries) this.land.addPath(c.path);
    this.outline = outlinePath();
    this.grid = graticule();
    const rng = createRng(42);
    this.waves = Array.from({ length: 900 }, () => { const y = rng.rnd(MAP.minY, MAP.maxY), e = edgeX(y); return { x: rng.rnd(-e, e), y, p: rng.rnd(0, TAU) }; });
    this.clouds = Array.from({ length: 26 }, () => ({ x: rng.rnd(-3, 3), y: rng.rnd(-1.3, 1.3), s: rng.rnd(0.05, 0.12), v: rng.rnd(0.004, 0.012) }));
    this.critters = [['🐋', -140, -15], ['🐳', -30, -40], ['🐬', 70, -30], ['⛵', -40, 35], ['🐙', 165, -35], ['🐢', -120, 15], ['🐧', -60, -66], ['🐻‍❄️', 30, 78], ['🦈', 95, -5], ['🚢', 160, 30]]
      .map(([e, lon, lat]) => { const [x, y] = project(lon, lat); return { e, x, y }; });
    this.mini = null;
  }

  // ---------- one frame ----------
  /**
   * cam = { x, y, s } (map point at the centre of the screen, pixels per map unit).
   * st = { here, target, stamps:Set, time, locale, name(c) }
   */
  draw(cx, W, H, cam, st) {
    const s = cam.s, t = st.time;
    cx.fillStyle = '#0b2540'; cx.fillRect(0, 0, W, H);
    // the still part of the map (sea, waves, coasts, countries) is one picture drawn once per zoom
    const k = this.#cache(s);
    const f = k.ppu / s; // source pixels per screen pixel
    let sx = (cam.x - W / 2 / s - k.x0) * k.ppu, sy = (cam.y - H / 2 / s - k.y0) * k.ppu, sw = W * f, sh = H * f, dx = 0, dy = 0;
    if (sx < 0) { dx = -sx / f; sw += sx; sx = 0; }
    if (sy < 0) { dy = -sy / f; sh += sy; sy = 0; }
    sw = Math.min(sw, k.canvas.width - sx); sh = Math.min(sh, k.canvas.height - sy);
    if (sw > 0 && sh > 0) cx.drawImage(k.canvas, sx, sy, sw, sh, dx, dy, sw / f, sh / f);
    cx.save();
    cx.translate(W / 2, H / 2); cx.scale(s, s); cx.translate(-cam.x, -cam.y);
    const px = 1 / s;
    const view = { x0: cam.x - W / 2 * px, x1: cam.x + W / 2 * px, y0: cam.y - H / 2 * px, y1: cam.y + H / 2 * px };
    const visible = this.countries.filter(c => !(c.box[2] < view.x0 || c.box[0] > view.x1 || c.box[3] < view.y0 || c.box[1] > view.y1));

    // target of a mission (pulses) and the country under the explorer
    if (st.target) { cx.fillStyle = `rgba(255,230,80,${0.15 + 0.15 * Math.sin(t * 4)})`; cx.fill(st.target.path); }
    if (st.here) {
      cx.fillStyle = 'rgba(255,255,255,.28)'; cx.fill(st.here.path);
      cx.strokeStyle = '#ffd23f'; cx.lineWidth = (4 + Math.sin(t * 5)) * px; cx.stroke(st.here.path);
    }
    cx.restore();

    // ---------- screen-space marks: landmarks, stamps, names ----------
    const toScreen = (x, y) => [W / 2 + (x - cam.x) * s, H / 2 + (y - cam.y) * s];
    cx.textAlign = 'center'; cx.textBaseline = 'middle';
    const base = Math.max(14, Math.min(W, H) * 0.024);
    for (const k of this.critters) {
      const [x, y] = toScreen(k.x, k.y); if (x < -60 || x > W + 60 || y < -60 || y > H + 60) continue;
      cx.font = `${base * 1.7}px ${FONT}`; cx.fillText(k.e, x, y + Math.sin(t * 1.3 + k.x * 9) * 4);
    }
    cx.font = `italic 700 ${base * 1.1}px ${FONT}`; cx.fillStyle = 'rgba(255,255,255,.55)';
    for (const [id, lon, lat] of OCEAN_LABELS) { const [x, y] = toScreen(...project(lon, lat)); if (x > -200 && x < W + 200 && y > -50 && y < H + 50) cx.fillText(st.ocean(id), x, y); }
    for (const c of visible) {
      const [x, y] = toScreen(c.label[0], c.label[1]), area = c.size * s * s;
      const stamped = st.stamps.has(c.id);
      if (c.rich) {
        const r = base * 1.25, bob = Math.sin(t * 2 + c.label[0] * 5) * 3;
        cx.fillStyle = 'rgba(255,255,255,.9)'; cx.beginPath(); cx.arc(x, y - r * 0.9 + bob, r, 0, TAU); cx.fill();
        cx.strokeStyle = stamped ? '#2a9d8f' : '#ffb703'; cx.lineWidth = 3; cx.stroke();
        cx.font = `${r * 1.15}px ${FONT}`; cx.fillStyle = '#000'; cx.fillText(stamped ? c.flag : c.icon, x, y - r * 0.85 + bob);
        if (!stamped) { cx.font = `${r * 0.7}px ${FONT}`; cx.fillText('⭐', x + r * 0.85, y - r * 1.7 + bob); }
      } else if (stamped && area > 60) { cx.font = `${base * 1.3}px ${FONT}`; cx.fillText(c.flag, x, y - base); }
      if (area > 2200 || c === st.here || (c.rich && area > 500)) {
        const fs = Math.max(11, Math.min(base * 1.15, Math.sqrt(area) * 0.09));
        cx.font = `800 ${fs}px ${FONT}`; cx.lineWidth = Math.max(3, fs * 0.25); cx.strokeStyle = 'rgba(20,30,50,.75)'; cx.fillStyle = '#fff';
        const ny = c.rich ? y + fs * 0.7 : y, name = st.name(c);
        cx.strokeText(name, x, ny); cx.fillText(name, x, ny);
      }
    }
    // drifting clouds above everything
    cx.fillStyle = 'rgba(255,255,255,.22)';
    for (const k of this.clouds) {
      const x = ((k.x + t * k.v + 3) % 6) - 3, [sx, sy] = toScreen(x, k.y), r = k.s * s;
      if (sx < -r * 3 || sx > W + r * 3 || sy < -r * 2 || sy > H + r * 2) continue;
      cx.beginPath(); cx.ellipse(sx, sy, r * 1.6, r * 0.55, 0, 0, TAU); cx.ellipse(sx - r * 0.7, sy - r * 0.25, r * 0.8, r * 0.5, 0, 0, TAU); cx.ellipse(sx + r * 0.6, sy - r * 0.35, r * 0.9, r * 0.6, 0, 0, TAU); cx.fill();
    }
  }

  /** Paints the still map once for zoom `s` (pixels per map unit), capped to a safe canvas size. */
  #cache(s) {
    if (this.still?.s === s) return this.still;
    const pad = 0.05, x0 = -MAP.maxX - pad, y0 = MAP.minY - pad, wu = (MAP.maxX + pad) * 2, hu = MAP.maxY - MAP.minY + pad * 2;
    const ppu = s * Math.min(devicePixelRatio || 1, Math.sqrt(12e6 / (wu * hu * s * s)));
    const canvas = document.createElement('canvas'); canvas.width = Math.ceil(wu * ppu); canvas.height = Math.ceil(hu * ppu);
    const cx = canvas.getContext('2d'), px = 1 / s;
    cx.scale(ppu, ppu); cx.translate(-x0, -y0);
    const g = cx.createLinearGradient(0, MAP.minY, 0, MAP.maxY);
    g.addColorStop(0, '#2a7ab8'); g.addColorStop(0.5, '#1f93c9'); g.addColorStop(1, '#2a6fb0');
    cx.fillStyle = g; cx.fill(this.outline);
    cx.save(); cx.clip(this.outline);
    cx.strokeStyle = 'rgba(255,255,255,.10)'; cx.lineWidth = 1.2 * px; cx.stroke(this.grid);
    cx.strokeStyle = 'rgba(255,255,255,.35)'; cx.lineWidth = 2 * px; cx.lineCap = 'round'; cx.beginPath();
    const ww = 7 * px;
    for (const w of this.waves) {
      const dy = Math.sin(w.p) * 2 * px;
      cx.moveTo(w.x - ww, w.y + dy); cx.quadraticCurveTo(w.x - ww / 2, w.y + dy - ww * 0.6, w.x, w.y + dy); cx.quadraticCurveTo(w.x + ww / 2, w.y + dy - ww * 0.6, w.x + ww, w.y + dy);
    }
    cx.stroke();
    cx.restore();
    cx.strokeStyle = 'rgba(255,255,255,.55)'; cx.lineWidth = 3 * px; cx.stroke(this.outline);
    // shallow water glow, shadow, land, borders
    cx.lineJoin = 'round';
    cx.strokeStyle = 'rgba(170,235,255,.35)'; cx.lineWidth = 14 * px; cx.stroke(this.land);
    cx.strokeStyle = 'rgba(210,250,255,.5)'; cx.lineWidth = 6 * px; cx.stroke(this.land);
    cx.save(); cx.translate(0, 5 * px); cx.fillStyle = 'rgba(10,40,60,.45)'; cx.fill(this.land); cx.restore();
    for (const c of this.countries) { cx.fillStyle = c.color; cx.fill(c.path); }
    cx.strokeStyle = 'rgba(255,255,255,.85)'; cx.lineWidth = 1.4 * px;
    for (const c of this.countries) cx.stroke(c.path);
    return (this.still = { s, canvas, ppu, x0, y0 });
  }

  // ---------- mini-map (whole world, bottom-left) ----------
  drawMini(cx, W, H, cam, player, st) {
    const mw = Math.min(W * 0.26, 300), sc = mw / (MAP.maxX * 2), mh = (MAP.maxY - MAP.minY) * sc, x0 = 12, y0 = H - mh - 12;
    if (!this.mini || this.mini.w !== mw) {
      const dpr = devicePixelRatio || 1, c = document.createElement('canvas'); c.width = mw * dpr; c.height = mh * dpr;
      const b = c.getContext('2d'); b.scale(dpr, dpr); b.translate(mw / 2, mh / 2); b.scale(sc, sc);
      b.fillStyle = '#1f7fbf'; b.fill(this.outline);
      for (const k of this.countries) { b.fillStyle = k.color; b.fill(k.path); }
      this.mini = { w: mw, img: c };
    }
    cx.save();
    cx.globalAlpha = 0.92; cx.fillStyle = 'rgba(10,25,45,.6)'; cx.beginPath(); cx.roundRect(x0 - 6, y0 - 6, mw + 12, mh + 12, 12); cx.fill();
    cx.drawImage(this.mini.img, x0, y0, mw, mh); cx.globalAlpha = 1;
    const m = (x, y) => [x0 + mw / 2 + x * sc, y0 + mh / 2 + y * sc];
    // stamped countries get a dot
    cx.fillStyle = '#2a9d8f'; for (const k of this.countries) if (st.stamps.has(k.id)) { const [a, b] = m(...k.label); cx.beginPath(); cx.arc(a, b, 2.5, 0, TAU); cx.fill(); }
    if (st.target && st.hint) { const [a, b] = m(...st.target.label); cx.strokeStyle = '#ffd23f'; cx.lineWidth = 2; cx.beginPath(); cx.arc(a, b, 6 + Math.sin(st.time * 6) * 2, 0, TAU); cx.stroke(); }
    const vw = W / cam.s * sc, vh = H / cam.s * sc, [vx, vy] = m(cam.x, cam.y);
    cx.strokeStyle = '#fff'; cx.lineWidth = 1.5; cx.strokeRect(vx - vw / 2, vy - vh / 2, vw, vh);
    const [px, py] = m(player.x, player.y); cx.fillStyle = '#ff3b30'; cx.strokeStyle = '#fff'; cx.lineWidth = 2; cx.beginPath(); cx.arc(px, py, 4.5, 0, TAU); cx.fill(); cx.stroke();
    cx.restore();
  }
}
