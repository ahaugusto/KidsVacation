// The hungry shark (original cartoon art). Drawn facing right and mirrored by `dir`.
// jaw 0..1 opens the mouth (pivoting lower jaw, two rows of teeth), bulge 0..1 swells the
// belly after a gulp, hungry 0..1 gives angry eyebrows. Size: ~2.6 world units long.
import { TAU } from '../../shared/core/math.js';

export function drawShark(cx, L, s, { t = 0, jaw = 0, bulge = 0, hungry = 0, wiggle = 0 } = {}) {
  const u = L.s;
  cx.save();
  cx.translate(L.sx(s.x), L.sy(s.y)); cx.scale(s.dir * u, u);
  cx.rotate(Math.sin(t * 9) * 0.05 * wiggle);
  const tail = Math.sin(t * (5 + hungry * 5)) * 0.18;
  // tail
  cx.fillStyle = '#4f6f8f';
  cx.beginPath(); cx.moveTo(-1.05, 0); cx.lineTo(-1.6, -0.62 + tail); cx.quadraticCurveTo(-1.35, 0, -1.55, 0.5 + tail); cx.closePath(); cx.fill();
  // dorsal + back pectoral fins
  cx.beginPath(); cx.moveTo(-0.35, -0.38); cx.quadraticCurveTo(-0.1, -1.05, 0.25, -0.42); cx.fill();
  cx.beginPath(); cx.moveTo(-0.85, -0.12); cx.lineTo(-1.05, -0.38); cx.lineTo(-0.7, -0.18); cx.fill();
  // body
  const bodyPath = () => { cx.beginPath(); cx.moveTo(1.38, 0.02); cx.bezierCurveTo(1.2, -0.5, 0.3, -0.52, -0.4, -0.36); cx.quadraticCurveTo(-0.95, -0.22, -1.12, 0); cx.quadraticCurveTo(-0.95, 0.22, -0.4, 0.32 + bulge * 0.3); cx.bezierCurveTo(0.2, 0.46 + bulge * 0.35, 0.7, 0.36, 0.55, 0.12); cx.lineTo(1.38, 0.02); cx.closePath(); };
  cx.fillStyle = '#5d84a8'; bodyPath(); cx.fill();
  // white belly
  cx.save(); bodyPath(); cx.clip();
  cx.fillStyle = '#eef4f8'; cx.beginPath(); cx.ellipse(0.05, 0.42 + bulge * 0.15, 1.15, 0.36 + bulge * 0.22, 0, 0, TAU); cx.fill();
  cx.restore();
  // gills
  cx.strokeStyle = '#3d5d7c'; cx.lineWidth = 0.045; cx.lineCap = 'round';
  for (let i = 0; i < 3; i++) { cx.beginPath(); cx.moveTo(0.28 - i * 0.12, -0.18); cx.quadraticCurveTo(0.34 - i * 0.12, 0, 0.26 - i * 0.12, 0.14); cx.stroke(); }
  // side fin
  cx.fillStyle = '#4f6f8f'; cx.beginPath(); cx.moveTo(0.1, 0.18); cx.quadraticCurveTo(-0.15, 0.62, -0.42, 0.66); cx.quadraticCurveTo(-0.15, 0.36, -0.15, 0.2); cx.fill();
  // mouth: cavity + lower jaw rotating around the hinge
  const hinge = { x: 0.5, y: 0.1 }, a = jaw * 0.75;
  const tip = { x: hinge.x + Math.cos(a) * 0.85, y: hinge.y + Math.sin(a) * 0.85 };
  if (jaw > 0.02) {
    cx.fillStyle = '#7a1f2b'; cx.beginPath(); cx.moveTo(hinge.x, hinge.y); cx.lineTo(1.36, 0.04); cx.lineTo(tip.x + 0.05, tip.y); cx.closePath(); cx.fill();
    cx.fillStyle = '#e0566a'; cx.beginPath(); cx.ellipse(hinge.x + 0.3, hinge.y + 0.12 * jaw, 0.22, 0.08 * jaw + 0.02, a / 2, 0, TAU); cx.fill(); // tongue
    teeth(cx, hinge.x + 0.08, 0.08, 1.3, 0.04, 6, 1);
    cx.save(); cx.translate(hinge.x, hinge.y); cx.rotate(a);
    cx.fillStyle = '#eef4f8'; cx.beginPath(); cx.moveTo(0, 0); cx.lineTo(0.88, -0.02); cx.quadraticCurveTo(0.6, 0.26, 0, 0.24); cx.fill();
    teeth(cx, 0.1, 0, 0.82, -0.02, 5, -1);
    cx.restore();
  } else {
    cx.strokeStyle = '#2e4a66'; cx.lineWidth = 0.05; cx.beginPath(); cx.moveTo(1.3, 0.06); cx.quadraticCurveTo(0.95, 0.2, 0.55, 0.12); cx.stroke();
    if (wiggle) { cx.fillStyle = '#fff'; for (let i = 0; i < 3; i++) { cx.beginPath(); cx.moveTo(0.75 + i * 0.16, 0.13); cx.lineTo(0.8 + i * 0.16, 0.22); cx.lineTo(0.85 + i * 0.16, 0.12); cx.fill(); } }
  }
  // eye
  cx.fillStyle = '#fff'; cx.beginPath(); cx.arc(0.82, -0.17, 0.13, 0, TAU); cx.fill();
  cx.fillStyle = '#1d1b33'; cx.beginPath(); cx.arc(0.86 + hungry * 0.02, -0.16, 0.07, 0, TAU); cx.fill();
  cx.fillStyle = '#fff'; cx.beginPath(); cx.arc(0.88, -0.19, 0.025, 0, TAU); cx.fill();
  if (hungry > 0.1) { cx.strokeStyle = '#2e4a66'; cx.lineWidth = 0.06; cx.beginPath(); cx.moveTo(0.66, -0.34 + 0.06 * hungry); cx.lineTo(0.98, -0.27); cx.stroke(); }
  cx.restore();
}

function teeth(cx, x0, y0, x1, y1, n, dirY) {
  cx.fillStyle = '#fff';
  for (let i = 0; i < n; i++) {
    const k = i / n, k2 = (i + 1) / n, ax = x0 + (x1 - x0) * k, ay = y0 + (y1 - y0) * k, bx = x0 + (x1 - x0) * k2, by = y0 + (y1 - y0) * k2;
    cx.beginPath(); cx.moveTo(ax, ay); cx.lineTo((ax + bx) / 2, (ay + by) / 2 + 0.11 * dirY); cx.lineTo(bx, by); cx.fill();
  }
}
