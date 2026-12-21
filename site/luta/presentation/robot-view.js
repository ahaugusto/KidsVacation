// The robot: its look, its animation state and the pieces that fly off.
// Drawn in "robot units" (origin = middle of the torso), scaled by layout.U.
import { TAU, clamp, decay } from '../../shared/core/math.js';
import { rrect as rr, fitFont, FONT } from '../../shared/render/draw.js';
import { PARTS } from '../domain/match.js';

export const PALETTES = [
  { body: '#8aa0c0', dark: '#4f6380', light: '#c4d2e6', acc: '#ffcc33', eye: '#4de8ff' },
  { body: '#e07a4a', dark: '#8f4022', light: '#f4b48e', acc: '#3ad0ff', eye: '#fff36b' },
  { body: '#5fb35a', dark: '#2f6b2c', light: '#a6dc9e', acc: '#ff6b9a', eye: '#ff5a3a' },
  { body: '#9a72d8', dark: '#553a8a', light: '#cdb6f2', acc: '#5af0a0', eye: '#ffde3a' },
  { body: '#e0b42f', dark: '#8a6a12', light: '#f6dc8a', acc: '#e8552a', eye: '#3ad0ff' }
];

/** Breakable parts: position on the robot and how to draw each one. */
export const PART = {
  antenna: { x: 0, y: -116, d(c, col) { c.strokeStyle = col.dark; c.lineWidth = 3.5; c.beginPath(); c.moveTo(0, 12); c.lineTo(0, -6); c.stroke(); c.fillStyle = col.acc; c.beginPath(); c.arc(0, -10, 6, 0, TAU); c.fill(); } },
  helmet: { x: 0, y: -97, d(c, col) { c.fillStyle = col.light; c.beginPath(); c.ellipse(0, 4, 31, 12, 0, Math.PI, 0); c.closePath(); c.fill(); c.fillStyle = col.acc; c.fillRect(-4, -8, 8, 12); } },
  padL: { x: -50, y: -30, d(c, col) { rr(c, -15, -12, 30, 24, 7, col.light); c.fillStyle = col.dark; for (const x of [-8, 8]) { c.beginPath(); c.arc(x, 0, 2.5, 0, TAU); c.fill(); } } },
  padR: { x: 50, y: -30, d(c, col) { PART.padL.d(c, col); } },
  jaw: { x: 0, y: -59, d(c, col) { rr(c, -17, -6, 34, 12, 3, col.light); c.strokeStyle = col.dark; c.lineWidth = 2; c.beginPath(); for (let x = -11; x <= 11; x += 5.5) { c.moveTo(x, -4); c.lineTo(x, 4); } c.stroke(); } },
  plate: { x: 0, y: 28, d(c, col) { rr(c, -32, -11, 64, 22, 6, col.light); c.fillStyle = col.dark; for (const [x, y] of [[-26, -6], [26, -6], [-26, 6], [26, 6]]) { c.beginPath(); c.arc(x, y, 2.5, 0, TAU); c.fill(); } c.fillStyle = col.acc; c.fillRect(-12, -3, 24, 6); } }
};

/** Draws any piece (fixed body parts or breakable ones) at the current origin. */
export function drawPart(c, id, col, broken) {
  if (id === 'torso') {
    rr(c, -46, -38, 92, 80, 12, col.body); c.lineWidth = 3; c.strokeStyle = col.dark; c.stroke();
    c.fillStyle = '#222'; c.fillRect(-30, 18, 60, 20); c.lineWidth = 3;   // wires behind the belly plate
    for (const [k, cc] of [[0, '#e8552a'], [1, '#3ad0ff'], [2, '#ffd23f']]) { c.strokeStyle = cc; c.beginPath(); c.moveTo(-28, 22 + k * 6); c.bezierCurveTo(-10, 34 - k * 4, 10, 18 + k * 5, 28, 26 + k * 4); c.stroke(); }
    rr(c, -38, -31, 76, 44, 6, '#0f2a1a'); c.strokeStyle = col.dark; c.lineWidth = 2.5; c.stroke();   // the screen
    return;
  }
  if (id === 'head') {
    rr(c, -32, -22, 64, 44, 10, col.body); c.lineWidth = 3; c.strokeStyle = col.dark; c.stroke();
    c.fillStyle = col.dark; for (const x of [-35, 35]) { c.beginPath(); c.arc(x, 0, 7, 0, TAU); c.fill(); }
    if (broken) { c.fillStyle = '#111'; c.fillRect(-15, 8, 30, 10); }
    return;
  }
  if (id === 'neck') { rr(c, -9, -7, 18, 14, 3, col.dark); return; }
  if (id === 'legL' || id === 'legR') { rr(c, -9, -22, 18, 40, 4, col.dark); rr(c, -15, 16, 30, 12, 5, col.body); return; }
  if (id === 'armL' || id === 'armR') { rr(c, -10, -22, 20, 44, 8, col.dark); return; }
  PART[id].d(c, col);
}

/** Animation state of the robot on screen (the domain only knows which parts are broken). */
export class RobotView {
  constructor(n, name, { dropped = false } = {}) {
    Object.assign(this, { n, name, col: PALETTES[n % PALETTES.length], broken: [], drop: dropped ? 0 : 1, recoil: 0, laugh: 0, punch: 0, dizzy: 0, windup: 0, blink: 0, landed: false, exploded: false, lastDir: 1 });
  }

  /** Screen y of the torso centre (falls in from above at the start). */
  y(L) { return L.RY - this.drop * this.drop * L.H; }
  shoulder(L, side) { return { x: L.RX + side * 50 * L.U, y: this.y(L) - 28 * L.U }; }

  update(dt) {
    this.drop = decay(this.drop, dt * 1.6);
    this.recoil = decay(this.recoil, dt * 3); this.laugh = decay(this.laugh, dt); this.punch = decay(this.punch, dt * 1.4); this.dizzy = decay(this.dizzy, dt);
    this.blink -= dt; if (this.blink < -3) this.blink = 0.15;
  }

  /** Draws body, face and the problem screen. `q` = { text, answer } or a plain string, `danger` 0..1. */
  draw(cx, L, time, { screen, answer, danger, armsDown }) {
    if (this.exploded) return;
    const y0 = this.y(L), lean = this.recoil * 0.12 * this.lastDir, shiver = danger > 0.75 ? Math.sin(time * 60) * 1.5 : 0;
    cx.save(); cx.translate(L.RX + shiver, y0); cx.scale(L.U, L.U);
    cx.fillStyle = '#0005'; cx.beginPath(); cx.ellipse(0, 90 + (L.GY - (y0 + 90 * L.U)) / L.U, 60 * (1 - this.drop * 0.6), 9, 0, 0, TAU); cx.fill();
    cx.rotate(lean);
    for (const [id, x, y] of [['legL', -17, 62], ['legR', 17, 62]]) { cx.save(); cx.translate(x, y); drawPart(cx, id, this.col); cx.restore(); }
    if (armsDown) for (const s of [-1, 1]) { cx.save(); cx.translate(s * 56, -6); cx.rotate(s * -0.15); drawPart(cx, 'armL', this.col); cx.restore(); }
    cx.save(); cx.translate(0, -44); drawPart(cx, 'neck', this.col); cx.restore();
    drawPart(cx, 'torso', this.col);
    if (screen) {
      cx.fillStyle = '#7dff9a'; cx.textAlign = 'center'; cx.textBaseline = 'middle';
      fitFont(cx, screen, 26, 68); cx.fillText(screen, 0, -14);
      cx.font = `800 14px ${FONT}`; cx.fillText(answer, 0, 4);
    }
    cx.save(); cx.translate(0, -72); drawPart(cx, 'head', this.col, this.broken.includes('jaw'));
    const angry = danger > 0.6 || this.punch > 0, lowHp = this.broken.length >= 4;
    for (const s of [-1, 1]) {
      cx.save(); cx.translate(s * 13, -4);
      if (lowHp && s === 1) { cx.strokeStyle = '#111'; cx.lineWidth = 3; cx.beginPath(); cx.moveTo(-5, -5); cx.lineTo(5, 5); cx.moveTo(5, -5); cx.lineTo(-5, 5); cx.stroke(); }
      else {
        cx.fillStyle = '#111'; cx.beginPath(); cx.arc(0, 0, 8.5, 0, TAU); cx.fill();
        cx.fillStyle = angry ? '#ff3a2a' : this.col.eye; cx.beginPath(); cx.ellipse(0, 0, 6, this.blink > 0 ? 1 : this.laugh > 0 ? 3 : 6, 0, 0, TAU); cx.fill();
      }
      if (angry) { cx.strokeStyle = '#111'; cx.lineWidth = 3.5; cx.beginPath(); cx.moveTo(8 * s, -13); cx.lineTo(-8 * s, -9); cx.stroke(); }
      cx.restore();
    }
    cx.restore();
    for (const id of PARTS) if (!this.broken.includes(id)) { const p = PART[id]; cx.save(); cx.translate(p.x, p.y + (id === 'jaw' && this.laugh > 0 ? Math.abs(Math.sin(time * 18)) * 4 : 0)); drawPart(cx, id, this.col); cx.restore(); }
    if (this.broken.includes('jaw') && this.laugh > 0) { cx.fillStyle = '#ff5a3a'; cx.fillRect(-10, -60, 20, 3); }
    if (this.dizzy > 0) { cx.fillStyle = '#ffd23f'; cx.font = '16px system-ui'; cx.textAlign = 'center'; for (let i = 0; i < 3; i++) { const a = time * 5 + i * TAU / 3; cx.fillText('⭐', Math.cos(a) * 34, -100 + Math.sin(a) * 8); } }
    if (this.broken.length >= 3) { cx.fillStyle = '#5558'; for (let i = 0; i < 3; i++) { const k = (time * 0.6 + i / 3) % 1; cx.globalAlpha = (1 - k) * 0.6; cx.beginPath(); cx.arc(8 + Math.sin(k * 6 + i) * 6, -100 - k * 60, 6 + k * 14, 0, TAU); cx.fill(); } cx.globalAlpha = 1; }
    cx.restore();
  }

  /** The fist winding up beside the head before a counterattack. `k` = 0..1 charge. */
  drawCharge(cx, L, time, k) {
    const s = L.R * (0.7 + 0.3 * k), x = L.RX + 95 * L.U, y = this.y(L) - 120 * L.U + Math.sin(time * 30) * 3;
    cx.save(); cx.translate(x, y);
    cx.fillStyle = `rgba(255,60,40,${0.35 + 0.2 * Math.sin(time * 16)})`; cx.beginPath(); cx.arc(0, 0, s * 1.5, 0, TAU); cx.fill();
    rr(cx, -s * 0.9, -s * 0.8, s * 1.8, s * 1.6, s * 0.45, this.col.body); cx.lineWidth = 5; cx.strokeStyle = this.col.dark; cx.stroke();
    cx.fillStyle = this.col.light; for (let i = 0; i < 4; i++) { cx.beginPath(); cx.arc(-s * 0.55 + i * s * 0.37, -s * 0.5, s * 0.2, 0, TAU); cx.fill(); }
    cx.restore();
    const sh = this.shoulder(L, 1);
    cx.strokeStyle = this.col.dark; cx.lineWidth = 16; cx.lineCap = 'round'; cx.beginPath(); cx.moveTo(sh.x, sh.y); cx.quadraticCurveTo(x + 20, this.y(L) - 40 * L.U, x, y + s * 0.6); cx.stroke();
  }

  /** A giant fist flying at the screen. */
  drawPunch(cx, L) {
    if (this.punch <= 0) return;
    const k = 1 - this.punch, s = L.R * (1 + k * k * 9);
    cx.save(); cx.translate(L.W / 2, L.H * 0.5); cx.globalAlpha = Math.min(1, this.punch * 3);
    rr(cx, -s, -s * 0.9, s * 2, s * 1.8, s * 0.5, this.col.body); cx.lineWidth = 6; cx.strokeStyle = this.col.dark; cx.stroke();
    cx.fillStyle = this.col.light; for (let i = 0; i < 4; i++) { cx.beginPath(); cx.arc(-s * 0.6 + i * s * 0.4, -s * 0.55, s * 0.22, 0, TAU); cx.fill(); }
    cx.restore(); cx.globalAlpha = 1;
  }
}

/** Pieces flying off the robot, bouncing on the floor. */
export class Debris {
  constructor(rng) { this.rng = rng; this.list = []; }
  clear() { this.list = []; }

  breakOff(L, robot, id, dir, particles) {
    const p = PART[id], r = this.rng, ox = L.RX + p.x * L.U, oy = robot.y(L) + p.y * L.U;
    this.list.push({ id, col: robot.col, x: ox, y: oy, vx: dir * r.rnd(250, 500) + p.x * L.U * 2, vy: r.rnd(-700, -450), rot: 0, vr: r.rnd(-8, 8), life: 3 });
    particles.emit(16, ox, oy, { c: '#ffd23f', sp: 380, life: 0.6 }); particles.emit(8, ox, oy, { c: robot.col.light, sp: 300, life: 0.8 });
  }

  explode(L, robot, particles) {
    const r = this.rng, y0 = robot.y(L);
    const bits = [['torso', 0, 0], ['head', 0, -72], ['legL', -17, 62], ['legR', 17, 62], ['armL', -55, -10], ['armR', 55, -10], ['neck', 0, -44]];
    for (const [id, x, y] of bits) this.list.push({ id, col: robot.col, x: L.RX + x * L.U, y: y0 + y * L.U, vx: (x || r.rnd(-1, 1) * 40) * L.U * r.rnd(4, 9) + r.rnd(-80, 80), vy: r.rnd(-900, -500), rot: 0, vr: r.rnd(-6, 6), life: 3.5 });
    for (let i = 0; i < 4; i++) particles.emit(25, L.RX + r.rnd(-40, 40) * L.U, y0 + r.rnd(-90, 40) * L.U, { c: r.pick(['#ffd23f', '#ff8a2a', '#ff4a2a', '#fff']), sp: 700, life: 0.9 });
  }

  update(dt, L) {
    for (const d of this.list) { d.vy += 1600 * dt; d.x += d.vx * dt; d.y += d.vy * dt; d.rot += d.vr * dt; d.life -= dt; if (d.y > L.GY - 6 && d.vy > 0) { d.y = L.GY - 6; d.vy *= -0.35; d.vx *= 0.6; d.vr *= 0.6; } }
    this.list = this.list.filter(d => d.life > 0);
  }

  draw(cx, L) {
    for (const d of this.list) { cx.save(); cx.globalAlpha = clamp(d.life, 0, 1); cx.translate(d.x, d.y); cx.rotate(d.rot); cx.scale(L.U, L.U); drawPart(cx, d.id, d.col); cx.restore(); }
    cx.globalAlpha = 1;
  }
}
