// The human body: the player's own colours outside; muscles, bones or organs under the magnifier.
// Schematic, educational drawings only: the figure is always dressed outside, and the inside
// layers show no skin details at all (constitution: the child comes first).
import { FIG } from '../../content/body.js';
import { TAU, blob, ellipse, shade, vgrad } from '../paint.js';

const P = (box, fx, fy) => [box.x + box.w * (0.5 + fx * FIG.h * 9 / 16), box.y + box.h * (FIG.top + fy * FIG.h)];

/** Joint positions of the standing figure (fx, fy). */
const J = {
  head: [0, 0.068], neck: [0, 0.14], sh: [0.115, 0.185], el: [0.16, 0.335], wr: [0.185, 0.48], hand: [0.19, 0.52],
  hip: [0.06, 0.5], knee: [0.062, 0.74], ank: [0.062, 0.95]
};

function limb(c, box, a, b, w, color) {
  const [x1, y1] = P(box, ...a), [x2, y2] = P(box, ...b), s = box.h * FIG.h;
  c.strokeStyle = color; c.lineWidth = w * s; c.lineCap = 'round'; c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke();
}
const mirror = ([x, y]) => [-x, y];

/** Trunk outline from shoulders to hips (pad grows it, for outlines). */
function trunk(c, box, color, pad = 0, bottom = 0.52) {
  const s = box.h * FIG.h, p = pad, [cx, top] = P(box, 0, 0.165);
  const yb = box.y + box.h * (FIG.top + bottom * FIG.h);
  c.fillStyle = color; c.beginPath();
  c.moveTo(cx - s * (0.1 + p), top - s * p);
  c.quadraticCurveTo(cx, top - s * (0.02 + p), cx + s * (0.1 + p), top - s * p);
  c.quadraticCurveTo(cx + s * (0.135 + p), top + s * 0.01, cx + s * (0.125 + p), top + s * 0.08);
  c.lineTo(cx + s * (0.1 + p), yb + s * p); c.lineTo(cx - s * (0.1 + p), yb + s * p);
  c.lineTo(cx - s * (0.125 + p), top + s * 0.08);
  c.quadraticCurveTo(cx - s * (0.135 + p), top + s * 0.01, cx - s * (0.1 + p), top - s * p);
  c.fill();
}

/** The silhouette (used outside as skin, and inside as the faint outline). */
function silhouette(c, box, skin, pad = 0) {
  const s = box.h * FIG.h, q = pad * 2;
  for (const side of [1, -1]) {
    const m = p => [p[0] * side, p[1]];
    limb(c, box, m(J.sh), m(J.el), 0.055 + q, skin); limb(c, box, m(J.el), m(J.wr), 0.045 + q, skin);
    limb(c, box, m(J.hip), m(J.knee), 0.075 + q, skin); limb(c, box, m(J.knee), m(J.ank), 0.058 + q, skin);
    const [hx, hy] = P(box, ...m(J.hand)); ellipse(c, hx, hy, s * (0.027 + pad), s * (0.036 + pad), skin);
    const [fx, fy] = P(box, ...m(J.ank)); ellipse(c, fx + side * s * 0.018, fy + s * 0.028, s * (0.042 + pad), s * (0.022 + pad), skin);
  }
  limb(c, box, J.neck, [0, 0.19], 0.05 + q, skin);
  trunk(c, box, skin, pad);
  const [hx, hy] = P(box, ...J.head); ellipse(c, hx, hy, s * (0.058 + pad), s * (0.066 + pad), skin);
  for (const side of [1, -1]) ellipse(c, hx + side * s * 0.06, hy + s * 0.008, s * (0.013 + pad), s * (0.019 + pad), skin);
}

function outside(c, box, look) {
  const s = box.h * FIG.h, skin = look.skin, ink = '#2a1d2a', dark = shade(skin, -0.25);
  vgrad(c, box.x - box.w, box.y - box.h, box.w * 3, box.h * 3, ['#cfe9ff', '#eef6ff', '#d9f0d0']);
  const [fx, fy] = P(box, 0, 1.0); ellipse(c, fx, fy + s * 0.02, s * 0.18, s * 0.025, '#00000022');
  silhouette(c, box, ink, 0.007);
  silhouette(c, box, skin);
  // knees and elbows shading
  for (const side of [1, -1]) { const [kx, ky] = P(box, J.knee[0] * side, J.knee[1]); ellipse(c, kx, ky, s * 0.02, s * 0.01, dark); }
  // fingernails: small light marks at the fingertips
  for (const side of [1, -1]) { const [hx, hy] = P(box, J.hand[0] * side, J.hand[1]); for (let f = -1; f <= 1; f++) ellipse(c, hx + f * s * 0.011, hy + s * 0.03 - Math.abs(f) * s * 0.003, s * 0.0045, s * 0.004, shade(skin, 0.35)); }
  // t-shirt: trunk + sleeves, with a collar
  trunk(c, box, ink, 0.007, 0.49);
  for (const side of [1, -1]) limb(c, box, [J.sh[0] * side, J.sh[1]], [0.14 * side, 0.255], 0.075, ink);
  for (const side of [1, -1]) limb(c, box, [J.sh[0] * side, J.sh[1]], [0.14 * side, 0.255], 0.062, look.shirt);
  trunk(c, box, look.shirt, 0, 0.49);
  const [nx, ny] = P(box, 0, 0.168); c.fillStyle = skin; c.beginPath(); c.ellipse(nx, ny, s * 0.035, s * 0.02, 0, 0, Math.PI); c.fill();
  c.strokeStyle = shade(look.shirt, -0.3); c.lineWidth = s * 0.006; c.beginPath(); c.ellipse(nx, ny, s * 0.037, s * 0.022, 0, 0, Math.PI); c.stroke();
  // shorts
  const [bx, by] = P(box, 0, 0.47);
  c.fillStyle = ink; c.beginPath(); c.roundRect(bx - s * 0.108, by - s * 0.007, s * 0.216, s * 0.09, s * 0.03); c.fill();
  for (const side of [1, -1]) limb(c, box, [J.hip[0] * side, 0.52], [J.hip[0] * side * 1.05, 0.6], 0.09, ink);
  c.fillStyle = look.bottom; c.beginPath(); c.roundRect(bx - s * 0.1, by, s * 0.2, s * 0.08, s * 0.025); c.fill();
  for (const side of [1, -1]) limb(c, box, [J.hip[0] * side, 0.52], [J.hip[0] * side * 1.05, 0.6], 0.078, look.bottom);
  // shoes
  for (const side of [1, -1]) {
    const [x, y] = P(box, J.ank[0] * side + 0.018 * side, J.ank[1] + 0.03);
    ellipse(c, x, y, s * 0.05, s * 0.027, ink); ellipse(c, x, y - s * 0.002, s * 0.044, s * 0.021, look.shoes);
    c.fillStyle = '#ffffff'; c.fillRect(x - s * 0.044, y + s * 0.006, s * 0.088, s * 0.006);
  }
  // face
  const [hx, hy] = P(box, ...J.head);
  c.fillStyle = look.hair; c.beginPath(); c.ellipse(hx, hy - s * 0.012, s * 0.064, s * 0.06, 0, Math.PI * 1.02, Math.PI * 1.98); c.fill();
  c.beginPath(); c.ellipse(hx - s * 0.015, hy - s * 0.045, s * 0.05, s * 0.022, -0.25, 0, TAU); c.fill();
  for (const side of [1, -1]) {
    ellipse(c, hx + side * s * 0.022, hy + s * 0.004, s * 0.011, s * 0.013, '#ffffff');
    blob(c, hx + side * s * 0.022, hy + s * 0.006, s * 0.007, look.eyes); blob(c, hx + side * s * 0.02, hy + s * 0.003, s * 0.0025, '#ffffff');
    c.strokeStyle = look.hair; c.lineWidth = s * 0.005; c.lineCap = 'round'; c.beginPath(); c.moveTo(hx + side * s * 0.012, hy - s * 0.016); c.lineTo(hx + side * s * 0.032, hy - s * 0.018); c.stroke();
    blob(c, hx + side * s * 0.036, hy + s * 0.026, s * 0.009, '#ff8a8a', 0.45);
  }
  c.strokeStyle = shade(skin, -0.45); c.lineWidth = s * 0.006; c.lineCap = 'round';
  c.beginPath(); c.arc(hx, hy + s * 0.028, s * 0.018, 0.25, Math.PI - 0.25); c.stroke();
  c.beginPath(); c.arc(hx, hy + s * 0.012, s * 0.006, 0.3, Math.PI - 0.3); c.stroke();
}

function xray(c, box, tint, body) {
  vgrad(c, box.x - box.w, box.y - box.h, box.w * 3, box.h * 3, tint);
  silhouette(c, box, body);
}

function muscles(c, box) {
  const s = box.h * FIG.h, red = '#d8505a', light = '#f08080', line = '#8a2a33';
  const mus = (fx, fy, rx, ry, rot = 0, col = light) => { const [x, y] = P(box, fx, fy); ellipse(c, x, y, rx * s, ry * s, col, rot); c.strokeStyle = line; c.lineWidth = s * 0.004; c.stroke(); };
  for (const side of [1, -1]) {
    mus(0.115 * side, 0.2, 0.04, 0.03, 0.4 * side, red);           // shoulder
    mus(0.138 * side, 0.26, 0.026, 0.058, -0.28 * side);             // biceps
    mus(0.172 * side, 0.405, 0.02, 0.065, -0.17 * side, red);         // forearm
    mus(0.06 * side, 0.235, 0.06, 0.04, 0, red);                    // chest
    mus(0.07 * side, 0.6, 0.042, 0.1, 0);                           // quadriceps
    mus(0.067 * side, 0.85, 0.032, 0.07, 0);                        // calf
    mus(0.03 * side, 0.095, 0.014, 0.02, 0.5 * side, red);          // cheek
  }
  for (let r = 0; r < 3; r++) for (const side of [1, -1]) { const [x, y] = P(box, 0.025 * side, 0.34 + r * 0.05); c.fillStyle = light; c.beginPath(); c.roundRect(x - s * 0.022, y, s * 0.044, s * 0.042, s * 0.01); c.fill(); c.strokeStyle = line; c.stroke(); }
  // diaphragm: a dome under the chest
  const [dx, dy] = P(box, 0, 0.345); c.strokeStyle = '#ffd0d0'; c.lineWidth = s * 0.008; c.beginPath(); c.ellipse(dx, dy, s * 0.11, s * 0.035, 0, Math.PI, TAU); c.stroke();
  // mouth ring
  const [mx, my] = P(box, 0, 0.115); c.strokeStyle = light; c.lineWidth = s * 0.008; c.beginPath(); c.ellipse(mx, my, s * 0.022, s * 0.012, 0, 0, TAU); c.stroke();
  for (const side of [1, -1]) { const [ex, ey] = P(box, 0.024 * side, 0.07); c.beginPath(); c.ellipse(ex, ey, s * 0.017, s * 0.012, 0, 0, TAU); c.stroke(); }
}

function bones(c, box) {
  const s = box.h * FIG.h, bone = '#f4efe0', edge = '#9aa6b8';
  const rod = (a, b, w) => { limb(c, box, a, b, w + 0.008, edge); limb(c, box, a, b, w, bone); const [x1, y1] = P(box, ...a), [x2, y2] = P(box, ...b); for (const [x, y] of [[x1, y1], [x2, y2]]) blob(c, x, y, w * s * 0.75, bone); };
  // skull + jaw
  const [hx, hy] = P(box, ...J.head);
  ellipse(c, hx, hy - s * 0.008, s * 0.055, s * 0.058, bone); c.strokeStyle = edge; c.lineWidth = s * 0.004; c.stroke();
  for (const side of [1, -1]) ellipse(c, hx + side * s * 0.022, hy, s * 0.014, s * 0.016, '#2a3a5a');
  ellipse(c, hx, hy + s * 0.02, s * 0.006, s * 0.01, '#2a3a5a');
  c.fillStyle = bone; c.beginPath(); c.roundRect(hx - s * 0.035, hy + s * 0.035, s * 0.07, s * 0.03, s * 0.012); c.fill(); c.stroke();
  // spine
  for (let i = 0; i < 17; i++) { const [x, y] = P(box, 0, 0.135 + i * 0.022); c.fillStyle = bone; c.beginPath(); c.roundRect(x - s * 0.012, y, s * 0.024, s * 0.016, s * 0.005); c.fill(); c.strokeStyle = edge; c.stroke(); }
  // ribs
  c.strokeStyle = bone; c.lineWidth = s * 0.011;
  for (let i = 0; i < 7; i++) for (const side of [1, -1]) {
    const [x, y] = P(box, 0, 0.2 + i * 0.026), w = s * (0.09 + Math.sin((i + 1) / 8 * Math.PI) * 0.025);
    c.beginPath(); c.ellipse(x, y + s * 0.02, w, s * 0.035, 0, side > 0 ? -Math.PI / 2 : Math.PI / 2 * 3, side > 0 ? 0.35 : Math.PI - 0.35, side < 0); c.stroke();
  }
  // collarbones, pelvis
  for (const side of [1, -1]) rod([0.015 * side, 0.165], [0.12 * side, 0.175], 0.012);
  const [px, py] = P(box, 0, 0.5);
  c.fillStyle = bone; c.beginPath(); c.moveTo(px, py - s * 0.02);
  c.bezierCurveTo(px + s * 0.1, py - s * 0.06, px + s * 0.11, py + s * 0.03, px + s * 0.04, py + s * 0.05);
  c.lineTo(px - s * 0.04, py + s * 0.05); c.bezierCurveTo(px - s * 0.11, py + s * 0.03, px - s * 0.1, py - s * 0.06, px, py - s * 0.02); c.fill(); c.strokeStyle = edge; c.lineWidth = s * 0.004; c.stroke();
  for (const side of [1, -1]) {
    const m = p => [p[0] * side, p[1]];
    rod(m(J.sh), m(J.el), 0.016); rod(m(J.el), m(J.wr), 0.012); rod([J.el[0] * side + 0.012 * side, J.el[1]], [J.wr[0] * side + 0.012 * side, J.wr[1]], 0.009);
    rod(m(J.hip), m(J.knee), 0.022); rod(m(J.knee), m(J.ank), 0.017);
    const [kx, ky] = P(box, ...m(J.knee)); blob(c, kx, ky, s * 0.016, '#fffaf0');
    // hand: palm bones and fingers
    const [hx2, hy2] = P(box, ...m(J.hand));
    c.strokeStyle = bone; c.lineWidth = s * 0.006;
    for (let f = -2; f <= 2; f++) { c.beginPath(); c.moveTo(hx2 + f * s * 0.007, hy2 - s * 0.02); c.lineTo(hx2 + f * s * 0.011, hy2 + s * 0.035 - Math.abs(f) * s * 0.006); c.stroke(); }
    const [fx, fy] = P(box, ...m(J.ank)); c.beginPath(); c.moveTo(fx, fy); c.lineTo(fx + side * s * 0.05, fy + s * 0.035); c.stroke();
  }
}

function organs(c, box) {
  const s = box.h * FIG.h;
  // brain
  const [bx, by] = P(box, 0, 0.055);
  ellipse(c, bx, by, s * 0.05, s * 0.04, '#f6a8c0'); c.strokeStyle = '#c86a8a'; c.lineWidth = s * 0.004;
  for (let i = 0; i < 6; i++) { c.beginPath(); c.arc(bx - s * 0.03 + i * s * 0.012, by + (i % 2 ? -1 : 1) * s * 0.008, s * 0.012, 0, Math.PI * (i % 2 ? 1 : -1), i % 2 === 0); c.stroke(); }
  c.beginPath(); c.moveTo(bx, by - s * 0.04); c.lineTo(bx, by + s * 0.03); c.stroke();
  // windpipe and lungs
  const [wx, wy] = P(box, 0, 0.14); c.strokeStyle = '#e8c8d0'; c.lineWidth = s * 0.014; c.beginPath(); c.moveTo(wx, wy); c.lineTo(wx, wy + s * 0.09); c.stroke();
  for (const side of [1, -1]) { const [lx, ly] = P(box, 0.06 * side, 0.25); ellipse(c, lx, ly, s * 0.05, s * 0.085, '#f08aa0', -0.08 * side); c.strokeStyle = '#c05a70'; c.lineWidth = s * 0.004; c.stroke(); }
  // heart
  const [hx, hy] = P(box, 0.03, 0.275), r = s * 0.03;
  c.fillStyle = '#e02a3a'; c.beginPath(); c.moveTo(hx, hy + r * 1.1);
  c.bezierCurveTo(hx - r * 1.6, hy - r * 0.2, hx - r * 0.8, hy - r * 1.3, hx, hy - r * 0.5);
  c.bezierCurveTo(hx + r * 0.8, hy - r * 1.3, hx + r * 1.6, hy - r * 0.2, hx, hy + r * 1.1); c.fill();
  // liver, stomach
  const [lx, ly] = P(box, -0.045, 0.355); ellipse(c, lx, ly, s * 0.07, s * 0.035, '#9a3a2a', 0.2);
  const [sx, sy] = P(box, 0.05, 0.37); ellipse(c, sx, sy, s * 0.04, s * 0.03, '#f0a070', -0.4); c.strokeStyle = '#b8603a'; c.stroke();
  // blood vessels (viewer's left limbs): red arteries from the heart, blue veins back to it
  const path = (pts, col, w) => { c.strokeStyle = col; c.lineWidth = s * w; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); pts.forEach(([fx, fy], i) => { const [x, y] = P(box, fx, fy); i ? c.lineTo(x, y) : c.moveTo(x, y); }); c.stroke(); };
  const art = '#ff3b4a', vein = '#4a7cff', nerve = '#ffd84a';
  path([[0.02, 0.26], [0.005, 0.2], [-0.06, 0.185], [-0.115, 0.2], [-0.15, 0.32], [-0.17, 0.42], [-0.185, 0.5]], art, 0.008);
  path([[0.0, 0.28], [-0.02, 0.21], [-0.075, 0.2], [-0.125, 0.215], [-0.165, 0.34], [-0.183, 0.44], [-0.197, 0.51]], vein, 0.007);
  path([[0.01, 0.3], [0.0, 0.48], [-0.05, 0.52], [-0.062, 0.7], [-0.058, 0.9]], art, 0.009);
  path([[-0.012, 0.3], [-0.015, 0.48], [-0.07, 0.53], [-0.074, 0.7], [-0.07, 0.9]], vein, 0.008);
  for (const [fx, fy] of [[-0.17, 0.42], [-0.06, 0.7], [-0.15, 0.32]]) { path([[fx, fy], [fx - 0.012, fy + 0.03]], art, 0.004); path([[fx - 0.01, fy + 0.01], [fx + 0.008, fy + 0.035]], vein, 0.004); }
  // nerves (viewer's right limbs): yellow wires from the spinal cord
  path([[0, 0.1], [0, 0.48]], nerve, 0.007);
  path([[0, 0.19], [0.06, 0.19], [0.12, 0.21], [0.16, 0.335], [0.178, 0.43], [0.19, 0.51]], nerve, 0.006);
  path([[0, 0.48], [0.055, 0.52], [0.068, 0.74], [0.066, 0.94]], nerve, 0.006);
  for (const [fx, fy, d] of [[0.16, 0.335, 1], [0.178, 0.43, -1], [0.068, 0.62, 1], [0.068, 0.82, -1], [0.19, 0.51, 1]]) {
    path([[fx, fy], [fx + d * 0.02, fy + 0.025]], nerve, 0.003); path([[fx, fy], [fx - d * 0.015, fy + 0.03]], nerve, 0.003);
  }
  // pancreas, behind the stomach
  const [px, py] = P(box, 0.0, 0.395); ellipse(c, px, py, s * 0.045, s * 0.012, '#f2c46a', -0.15); c.strokeStyle = '#b8903a'; c.lineWidth = s * 0.003; c.stroke();
  // bladder, low in the belly
  const [qx, qy] = P(box, 0, 0.535); ellipse(c, qx, qy, s * 0.026, s * 0.022, '#f6d860'); c.strokeStyle = '#c8a830'; c.lineWidth = s * 0.004; c.stroke();
  // kidneys (behind) with the tubes to the bladder
  for (const side of [1, -1]) path([[0.07 * side, 0.43], [0.03 * side, 0.5], [0.012 * side, 0.525]], '#e8c060', 0.004);
  for (const side of [1, -1]) { const [kx, ky] = P(box, 0.075 * side, 0.42); ellipse(c, kx, ky, s * 0.017, s * 0.028, '#b83a4a', 0.2 * side); }
  // intestines: a coiled tube inside a frame
  const [gx, gy] = P(box, 0, 0.46);
  c.strokeStyle = '#f4b0a0'; c.lineWidth = s * 0.009; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath();
  for (let row = 0; row < 4; row++) for (let i = 0; i <= 12; i++) { const k = i / 12, dir = row % 2 ? -1 : 1; c.lineTo(gx + (k - 0.5) * dir * s * 0.1, gy - s * 0.025 + row * s * 0.02 + Math.sin(k * TAU * 2) * s * 0.006); }
  c.stroke();
  c.strokeStyle = '#d88a70'; c.lineWidth = s * 0.018; c.beginPath(); c.moveTo(gx - s * 0.07, gy + s * 0.05); c.lineTo(gx - s * 0.07, gy - s * 0.04); c.lineTo(gx + s * 0.07, gy - s * 0.04); c.lineTo(gx + s * 0.07, gy + s * 0.05); c.stroke();
}

export const BODY_PAINTER = {
  paint(c, box, { mode, layer, look }) {
    if (mode === 'outer' || layer === 'skin') return outside(c, box, look);
    if (layer === 'muscles') { xray(c, box, ['#2a1420', '#3a1a28'], '#5a2a36'); return muscles(c, box); }
    if (layer === 'bones') { xray(c, box, ['#0f2238', '#1a3a5a'], '#2a4a6a'); return bones(c, box); }
    xray(c, box, ['#1a1838', '#2a2450'], '#3a3660'); organs(c, box);
  }
};

export { P as bodyPoint, mirror };
