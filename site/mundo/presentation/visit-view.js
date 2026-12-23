// The inside of a country: its shape big on the screen, a bubble for each discovery around it,
// and a card with the fact that is open. Bubbles open by holding a hand (or the mouse) over
// them for a moment, or by a tap.
import { TAU, clamp } from '../../shared/core/math.js';
import { FONT, fitFont } from '../../shared/render/draw.js';
import { topClear } from '../../shared/ui/mobile.js';

export const OPEN_DWELL = 0.8, EXIT_DWELL = 1.2;
const TOPIC_EMOJI = { lang: '🗣️', regions: '🗺️', food: '🍲', party: '🎉', place: '🏛️', animal: '🐾', fun: '💡', where: '🧭', capital: '🏙️' };

export function wrapText(cx, text, maxW) {
  const out = [];
  for (const para of String(text).split('\n')) {
    let line = '';
    for (const word of para.split(/\s+/).filter(Boolean)) {
      const tryLine = line ? line + ' ' + word : word;
      if (cx.measureText(tryLine).width > maxW && line) { out.push(line); line = word; } else line = tryLine;
    }
    out.push(line);
  }
  return out;
}

export class VisitView {
  /** country (from buildCountries), topics = ['lang', ...], emojiOf(topic) -> emoji. */
  constructor(country, topics, emojiOf = t => TOPIC_EMOJI[t]) {
    this.country = country;
    this.bubbles = topics.map(topic => ({ topic, emoji: emojiOf(topic) || TOPIC_EMOJI[topic], dwell: 0, pop: 0 }));
    this.exitB = { topic: 'exit', emoji: '✈️', dwell: 0, pop: 0 };
    this.card = null;  // { emoji, title, text, hello }
    this.stampT = 0; this.fade = 0;
    // the main land and the islands close to it (Japan's islands yes, Alaska and overseas lands no)
    const boxOf = r => { const b = [Infinity, Infinity, -Infinity, -Infinity]; for (let i = 0; i < r.length; i += 2) { b[0] = Math.min(b[0], r[i]); b[1] = Math.min(b[1], r[i + 1]); b[2] = Math.max(b[2], r[i]); b[3] = Math.max(b[3], r[i + 1]); } return b; };
    const mb = boxOf(country.main), mc = [(mb[0] + mb[2]) / 2, (mb[1] + mb[3]) / 2], reach = Math.max(0.15, Math.hypot(mb[2] - mb[0], mb[3] - mb[1]) * 1.1);
    const rings = country.rings.filter(r => { const b = boxOf(r); return Math.hypot((b[0] + b[2]) / 2 - mc[0], (b[1] + b[3]) / 2 - mc[1]) < reach; });
    this.path = new Path2D(); this.box = [Infinity, Infinity, -Infinity, -Infinity];
    for (const r of rings) {
      this.path.moveTo(r[0], r[1]); for (let i = 2; i < r.length; i += 2) this.path.lineTo(r[i], r[i + 1]); this.path.closePath();
      const b = boxOf(r); this.box = [Math.min(this.box[0], b[0]), Math.min(this.box[1], b[1]), Math.max(this.box[2], b[2]), Math.max(this.box[3], b[3])];
    }
  }

  layout(W, H) {
    // everything starts under the corner buttons (and the HUD row on narrow screens);
    // on short landscape screens the name stays in the card only, to leave room for the bubbles
    const land = W >= H * 1.1, top = topClear(W) + 4, title = !(land && H < 560);
    const tfs = title ? clamp(Math.min(W, H) * 0.075, 26, 56) : 0, ay = top + (title ? tfs * 1.25 : 0);
    const A = land ? { x: 0, y: ay, w: W * 0.56, h: H - ay - 10 } : { x: 0, y: ay, w: W, h: H * 0.56 - ay };
    const C = land ? { x: W * 0.57, y: top, w: W * 0.41, h: H - top - 16 } : { x: 12, y: H * 0.57, w: W - 24, h: H * 0.42 };
    const R = clamp(Math.min(A.w, A.h) * 0.085, 24, 70);
    const n = this.bubbles.length, cxm = A.x + A.w / 2, cym = A.y + A.h / 2;
    const rx = A.w / 2 - R * 1.25, ry = A.h / 2 - R * 1.75;
    // clockwise from the top, leaving the top-left corner free for the ✈️ back-to-map bubble
    this.bubbles.forEach((b, i) => { const a = -Math.PI / 2 + 0.25 + (n > 1 ? i / (n - 1) : 0.5) * (TAU - 1.5); Object.assign(b, { x: cxm + Math.cos(a) * rx, y: cym + Math.sin(a) * ry, r: R }); });
    // shape fitted inside the ring of bubbles
    const bw = this.box[2] - this.box[0], bh = this.box[3] - this.box[1], room = { w: (rx - R * 1.1) * 2, h: (ry - R * 1.1) * 2 };
    const s = Math.min(room.w / bw, room.h / bh);
    this.fit = { s, x: cxm - (this.box[0] + bw / 2) * s, y: cym - (this.box[1] + bh / 2) * s };
    Object.assign(this.exitB, { x: Math.max(R * 1.1 + 10, 64), y: ay + R * 1.05, r: R * 0.85 }); // room for its label
    this.L = { W, H, A, C, R, land, top, title, tfs };
  }

  all() { return [...this.bubbles, this.exitB]; }
  at(x, y, grow = 1.15) { return this.all().find(b => Math.hypot(x - b.x, y - b.y) < b.r * grow) || null; }

  /** Hover dwell with any of the given screen points. Returns the bubble to open, if one filled up. */
  update(dt, points) {
    let fired = null;
    this.fade = Math.min(1, this.fade + dt * 3);
    for (const b of this.all()) {
      const over = points.some(p => Math.hypot(p.x - b.x, p.y - b.y) < b.r * 1.15);
      const need = b === this.exitB ? EXIT_DWELL : OPEN_DWELL;
      // after a bubble opens it stays quiet until the hand or mouse leaves it,
      // so a cursor resting on it does not read the fact again and again
      if (!over) b.latched = false;
      b.dwell = over && !b.latched ? b.dwell + dt : Math.max(0, b.dwell - dt * 2);
      b.pop = Math.max(0, b.pop - dt * 3);
      if (b.dwell >= need) { b.dwell = 0; b.latched = true; b.pop = 1; fired = b; }
    }
    this.stampT = Math.max(0, this.stampT - dt);
    return fired;
  }

  draw(cx, st) {
    const { W, H, A, C, land } = this.L, c = this.country, t = st.time;
    // sky + hills in the continent's colour
    const g = cx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#8fd3ff'); g.addColorStop(1, '#e8f7ff');
    cx.fillStyle = g; cx.fillRect(0, 0, W, H);
    cx.fillStyle = c.color; cx.globalAlpha = 0.35;
    cx.beginPath(); cx.moveTo(0, H); for (let x = 0; x <= W; x += 20) cx.lineTo(x, H * 0.82 - Math.sin(x / W * 5 + 1) * H * 0.05); cx.lineTo(W, H); cx.fill();
    cx.globalAlpha = 1;
    // sun
    cx.fillStyle = '#ffd23f'; cx.beginPath(); cx.arc(W * 0.9, H * 0.1, Math.min(W, H) * 0.05, 0, TAU); cx.fill();

    // the country
    const f = this.fit;
    cx.save(); cx.translate(f.x, f.y); cx.scale(f.s, f.s);
    cx.save(); cx.translate(6 / f.s, 9 / f.s); cx.fillStyle = 'rgba(20,40,70,.35)'; cx.fill(this.path); cx.restore();
    cx.fillStyle = c.color; cx.fill(this.path);
    cx.lineJoin = 'round'; cx.strokeStyle = '#fff'; cx.lineWidth = 5 / f.s; cx.stroke(this.path);
    cx.restore();

    // title: flag and name
    const name = st.name(c);
    cx.textAlign = 'center'; cx.textBaseline = 'middle';
    if (this.L.title) {
      const fs = fitFont(cx, c.flag + ' ' + name, this.L.tfs, A.w - 24), ty = this.L.top + this.L.tfs * 0.6;
      cx.lineWidth = fs * 0.22; cx.strokeStyle = '#1d1b33'; cx.fillStyle = '#fff';
      cx.strokeText(c.flag + ' ' + name, A.x + A.w / 2, ty); cx.fillText(c.flag + ' ' + name, A.x + A.w / 2, ty);
    }

    // bubbles
    for (const b of this.all()) this.#bubble(cx, b, st, t);
    // card
    this.#card(cx, C, st, land);
    // stamp animation
    if (this.stampT > 0) this.#stamp(cx, W, H, st);
  }

  #bubble(cx, b, st, t) {
    const exit = b === this.exitB, seen = !exit && st.seen.includes(b.topic), open = this.card?.topic === b.topic;
    const r = b.r * (1 + b.pop * 0.25 + (open ? 0.06 : 0)), y = b.y + Math.sin(t * 2 + b.x) * 3;
    cx.fillStyle = 'rgba(0,0,0,.18)'; cx.beginPath(); cx.ellipse(b.x, b.y + b.r * 1.05, r * 0.8, r * 0.22, 0, 0, TAU); cx.fill();
    cx.fillStyle = exit ? '#3a86ff' : open ? '#ffd23f' : '#fff'; cx.beginPath(); cx.arc(b.x, y, r, 0, TAU); cx.fill();
    cx.lineWidth = Math.max(4, r * 0.1); cx.strokeStyle = exit ? '#1d4ed8' : seen ? '#2a9d8f' : '#ffb703'; cx.stroke();
    cx.font = `${r * 1.0}px ${FONT}`; cx.fillStyle = '#000'; cx.fillText(b.emoji, b.x, y + r * 0.05);
    if (seen) { cx.fillStyle = '#2a9d8f'; cx.beginPath(); cx.arc(b.x + r * 0.72, y - r * 0.72, r * 0.3, 0, TAU); cx.fill(); cx.fillStyle = '#fff'; cx.font = `800 ${r * 0.38}px ${FONT}`; cx.fillText('✓', b.x + r * 0.72, y - r * 0.7); }
    if (b.dwell > 0) {
      const need = exit ? EXIT_DWELL : OPEN_DWELL;
      cx.strokeStyle = '#e8552a'; cx.lineWidth = r * 0.16; cx.lineCap = 'round';
      cx.beginPath(); cx.arc(b.x, y, r * 1.12, -Math.PI / 2, -Math.PI / 2 + TAU * Math.min(1, b.dwell / need)); cx.stroke();
    }
    const label = exit ? st.t('backMap') : st.t('topics')[b.topic];
    cx.font = `800 ${Math.max(14, r * 0.34)}px ${FONT}`; cx.lineWidth = 5; cx.strokeStyle = 'rgba(29,27,51,.85)'; cx.fillStyle = '#fff';
    cx.strokeText(label, b.x, y + r * 1.35); cx.fillText(label, b.x, y + r * 1.35);
  }

  #card(cx, C, st) {
    const card = this.card || st.intro;
    const a = this.fade;
    cx.save(); cx.globalAlpha = a;
    cx.fillStyle = 'rgba(0,0,0,.18)'; cx.beginPath(); cx.roundRect(C.x + 6, C.y + 10, C.w, C.h, 26); cx.fill();
    cx.fillStyle = '#fffdf5'; cx.beginPath(); cx.roundRect(C.x, C.y, C.w, C.h, 26); cx.fill();
    cx.strokeStyle = '#ffb703'; cx.lineWidth = 5; cx.stroke();
    const pad = Math.max(16, C.w * 0.05), big = Math.min(C.h * 0.2, C.w * 0.2, 110);
    let y = C.y + pad + big * 0.55;
    cx.textAlign = 'center'; cx.textBaseline = 'middle';
    cx.font = `${big}px ${FONT}`; cx.fillStyle = '#000'; cx.fillText(card.emoji, C.x + C.w / 2, y);
    y += big * 0.75;
    const ts = fitFont(cx, card.title, Math.min(44, C.w * 0.08), C.w - pad * 2);
    cx.fillStyle = '#3a4a8a'; cx.fillText(card.title, C.x + C.w / 2, y); y += ts * 0.9;
    // body text: shrink until it fits
    const rest = C.y + C.h - pad - y - (card.hello ? Math.min(90, C.h * 0.2) : 0);
    let size = Math.min(44, C.w * 0.08, C.h * 0.07), lines;
    for (;;) { cx.font = `600 ${size}px ${FONT}`; lines = wrapText(cx, card.text, C.w - pad * 2); if (lines.length * size * 1.25 <= rest || size < 13) break; size *= 0.92; }
    cx.fillStyle = '#1d1b33'; cx.textAlign = 'left'; cx.textBaseline = 'top';
    lines.forEach((l, i) => cx.fillText(l, C.x + pad, y + i * size * 1.25));
    if (card.hello) {
      const hy = C.y + C.h - pad - Math.min(80, C.h * 0.17), hh = Math.min(80, C.h * 0.17);
      cx.fillStyle = '#e0f2fe'; cx.beginPath(); cx.roundRect(C.x + pad, hy, C.w - pad * 2, hh, 18); cx.fill();
      cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.fillStyle = '#0b4f8a';
      fitFont(cx, '👋 ' + card.hello, hh * 0.5, C.w - pad * 3); cx.fillText('👋 ' + card.hello, C.x + C.w / 2, hy + hh / 2);
    }
    cx.restore();
  }

  #stamp(cx, W, H, st) {
    const k = this.stampT / 2.4, s = Math.min(W, H) * 0.32 * (k > 0.85 ? 1 + (k - 0.85) * 6 : 1);
    cx.save(); cx.globalAlpha = Math.min(1, this.stampT * 2); cx.translate(W / 2, H / 2); cx.rotate(-0.18);
    cx.strokeStyle = '#c1121f'; cx.lineWidth = s * 0.06; cx.beginPath(); cx.arc(0, 0, s, 0, TAU); cx.stroke();
    cx.beginPath(); cx.arc(0, 0, s * 0.82, 0, TAU); cx.lineWidth = s * 0.025; cx.stroke();
    cx.fillStyle = 'rgba(193,18,31,.9)'; cx.textAlign = 'center'; cx.textBaseline = 'middle';
    cx.font = `${s * 0.5}px ${FONT}`; cx.fillText(this.country.flag, 0, -s * 0.25);
    fitFont(cx, st.t('stampShort'), s * 0.24, s * 1.5); cx.fillText(st.t('stampShort'), 0, s * 0.3);
    cx.restore();
  }
}
