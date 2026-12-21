// Draws the player's character on a 2D canvas, in any pose, at any size.
//   drawAvatar(cx, avatar, { x, y, size, pose, t, dir, face, aim, alpha, shadow })
//     x, y   where the feet touch the ground (bottom centre). For 'swim' and 'roll': the body centre.
//     size   height of the character standing, in px (hair included)
//     pose   stand | run | jump | duck | roll | swim | cheer | sad | sit | grab | hurt | eaten
//     t      seconds (animations: running legs, blinking, waving...). Pass the game clock.
//     dir    1 = looking right, -1 = looking left
//     face   optional expression: happy | open | wow | sad | hurt | cheeks (holding breath) | focus
//     aim    'grab' only: arm angle in radians, 0 = down, PI/2 = straight ahead, PI = up
//   drawHead(cx, avatar, { x, y, size, face, t, dir })  portrait, x/y = centre, size = width in px
//
// The figure is built from a tiny skeleton (pose -> joint angles) in a 100-unit-tall space,
// so every look (hair, clothes, wheelchair, prosthesis, robot) works in every pose.
import { normalizeAvatar } from './model.js';

const TAU = Math.PI * 2;
const OUT = '#2b1d14', ROBOT_OUT = '#1d2535';
const L = { thigh: 16, shin: 16, upper: 12.5, fore: 12, torso: 24, neck: 15, head: 17 };

// ---------- colour helpers ----------
function mix(hexA, hexB, k) {
  const a = parseInt(hexA.slice(1), 16), b = parseInt(hexB.slice(1), 16);
  const ch = s => Math.round(((a >> s) & 255) * (1 - k) + ((b >> s) & 255) * k);
  return '#' + ((1 << 24) | (ch(16) << 16) | (ch(8) << 8) | ch(0)).toString(16).slice(1);
}
const shade = (c, k = 0.2) => mix(c, '#000000', k);
const tint = (c, k = 0.25) => mix(c, '#ffffff', k);

// ---------- poses: joint angles (0 = hanging down, + = towards where the character looks) ----------
function pose(name, t, o) {
  const p = { lean: 0, tilt: 0, legs: [[-0.05, 0], [0.08, 0]], arms: [[-0.15, 0.25], [0.15, 0.3]], face: 'happy', lift: 0, spin: 0 };
  const breathe = Math.sin(t * 2.2) * 0.04;
  switch (name) {
    case 'run': {
      const ph = t * 11, s = Math.sin(ph), k = ph2 => -0.25 - 1.15 * Math.max(0, -Math.sin(ph2 - 0.6));
      p.lean = 0.16; p.legs = [[-0.75 * s, k(ph + Math.PI)], [0.75 * s, k(ph)]];
      p.arms = [[0.85 * s, 1.4], [-0.85 * s, 1.4]]; p.face = 'happy';
      break;
    }
    case 'jump': p.lean = -0.05; p.legs = [[0.45, -1.7], [0.95, -1.5]]; p.arms = [[-2.35, -0.2], [2.35, 0.2]]; p.face = 'open'; break;
    case 'duck': p.lean = 0.55; p.tilt = 0.1; p.legs = [[1.25, -2.35], [1.55, -2.4]]; p.arms = [[0.55, 1.1], [0.95, 0.9]]; p.face = 'focus'; break;
    case 'roll': p.lean = 0.95; p.tilt = 0.35; p.legs = [[1.95, -2.6], [2.05, -2.65]]; p.arms = [[1.35, 1.3], [1.55, 1.2]]; p.face = 'focus'; p.spin = t * 12; break;
    case 'swim': {
      const ph = t * 5;
      p.legs = [[0.35 * Math.sin(ph * 2), -0.25], [-0.35 * Math.sin(ph * 2), -0.25]];
      p.arms = [[ph % TAU, 0.35], [(ph + Math.PI) % TAU, 0.35]]; p.face = 'cheeks'; p.tilt = -0.25;
      break;
    }
    case 'cheer': p.arms = [[-2.45 - 0.25 * Math.sin(t * 10), -0.3], [2.4 + 0.25 * Math.sin(t * 10 + 1.5), 0.3]]; p.lift = Math.abs(Math.sin(t * 6)) * 7; p.face = 'open'; p.legs = [[-0.15, -0.2], [0.2, -0.2]]; break;
    case 'sad': p.lean = 0.12; p.tilt = 0.3; p.arms = [[0.02, 0.05], [0.05, 0.05]]; p.legs = [[-0.02, 0], [0.04, 0]]; p.face = 'sad'; break;
    case 'sit': p.legs = [[1.45, -1.45], [1.55, -1.5]]; p.arms = [[0.55, 0.7], [0.7, 0.6]]; break;
    case 'grab': { const aim = o.aim ?? 2.1; p.lean = 0.1; p.arms = [[-0.35, 0.5], [aim, 0.1]]; p.legs = [[-0.25, 0], [0.3, -0.1]]; p.face = 'focus'; break; }
    case 'hurt': p.lean = -0.3; p.tilt = -0.2; p.arms = [[-0.9, 0.6], [-0.5, 0.8]]; p.legs = [[-0.2, 0], [0.35, -0.3]]; p.face = 'hurt'; break;
    case 'eaten': { const w = Math.sin(t * 20); p.arms = [[-2.4 - 0.5 * w, -0.4], [2.35 + 0.5 * w, 0.4]]; p.legs = [[0.5 * w, -0.6], [-0.5 * w, -0.6]]; p.face = 'wow'; p.lean = -0.1; break; }
    default: p.arms[1][0] += breathe; p.arms[0][0] -= breathe;
  }
  return p;
}

// ---------- skeleton ----------
const dirv = a => [Math.sin(a), Math.cos(a)];
const rot = ([x, y], a) => [x * Math.cos(a) + y * Math.sin(a), -x * Math.sin(a) + y * Math.cos(a)];
function chain(base, a1, a2, l1, l2) {
  const [sx, sy] = dirv(a1), mid = [base[0] + sx * l1, base[1] + sy * l1];
  const [ex, ey] = dirv(a1 + a2);
  return [base, mid, [mid[0] + ex * l2, mid[1] + ey * l2], a1 + a2];
}

function skeleton(p, seated) {
  const hip = [0, 0];
  const top = rot([0, -L.torso], -p.lean), along = (dx, dy) => { const [x, y] = rot([dx, dy], -p.lean); return [hip[0] + x, hip[1] + y]; };
  const sh = [along(-3, -L.torso + 1), along(4, -L.torso + 1)];
  const head = along(1.5, -L.torso - L.neck);
  const legs = p.legs.map((lg, i) => chain([i ? 3 : -2, 0], lg[0], lg[1], L.thigh, L.shin));
  const arms = p.arms.map((am, i) => chain(sh[i], am[0] - p.lean, am[1], L.upper, L.fore));
  return { hip, top: [hip[0] + top[0], hip[1] + top[1]], head, legs, arms, seated };
}

// ---------- primitives ----------
function seg(c, a, b, w, col, out) {
  c.lineCap = 'round';
  c.strokeStyle = out; c.lineWidth = w + 2.6; c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke();
  c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke();
}
function dot(c, x, y, r, fill, out, lw = 1.3) { c.beginPath(); c.arc(x, y, r, 0, TAU); if (fill) { c.fillStyle = fill; c.fill(); } if (out) { c.strokeStyle = out; c.lineWidth = lw; c.stroke(); } }
function ell(c, x, y, rx, ry, a, fill, out, lw = 1.3) { c.beginPath(); c.ellipse(x, y, rx, ry, a, 0, TAU); if (fill) { c.fillStyle = fill; c.fill(); } if (out) { c.strokeStyle = out; c.lineWidth = lw; c.stroke(); } }
function rr(c, x, y, w, h, r, fill, out, lw = 1.3) { c.beginPath(); c.roundRect ? c.roundRect(x, y, w, h, r) : c.rect(x, y, w, h); if (fill) { c.fillStyle = fill; c.fill(); } if (out) { c.strokeStyle = out; c.lineWidth = lw; c.stroke(); } }
const lerp = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];

// ---------- body parts ----------
function drawLeg(c, a, leg, back, prosthetic) {
  const [hip, knee, foot, ang] = leg, robot = a.body === 'robot', out = robot ? ROBOT_OUT : OUT;
  const sk = back ? shade(robot ? a.metal : a.skin, 0.15) : robot ? a.metal : a.skin;
  const cloth = back ? shade(a.bottomColor, 0.15) : a.bottomColor;
  if (robot) {
    seg(c, hip, knee, 6.5, sk, out); seg(c, knee, foot, 6, sk, out); dot(c, knee[0], knee[1], 3.4, shade(a.metal, 0.3), out, 1);
  } else if (prosthetic) {
    seg(c, hip, knee, 8.5, a.bottom === 'pants' ? cloth : sk, out);
    if (a.bottom === 'shorts') seg(c, hip, lerp(hip, knee, 0.6), 9.5, cloth, out);
    seg(c, knee, lerp(knee, foot, 0.25), 7.5, '#4a4f5a', out);           // socket
    seg(c, lerp(knee, foot, 0.25), foot, 3, '#c7ced8', out);              // pylon
    // running blade: a J that curves forward
    c.save(); c.translate(foot[0], foot[1]); c.rotate(-ang);
    c.lineCap = 'round'; c.strokeStyle = out; c.lineWidth = 5.4; c.beginPath(); c.moveTo(0, -2); c.quadraticCurveTo(0, 4, 7, 3); c.stroke();
    c.strokeStyle = '#30343c'; c.lineWidth = 3; c.stroke(); c.restore();
    return;
  } else {
    seg(c, hip, knee, 8.5, a.bottom === 'pants' ? cloth : sk, out);
    seg(c, knee, foot, 8, a.bottom === 'pants' ? cloth : sk, out);
    if (a.bottom === 'shorts') seg(c, hip, lerp(hip, knee, 0.62), 9.5, cloth, out);
  }
  // shoe pointing forward
  c.save(); c.translate(foot[0], foot[1]); c.rotate(-ang);
  ell(c, 2.6, 1.6, 6, 3.4, 0, back ? shade(robot ? shade(a.metal, 0.35) : a.shoes, 0.15) : robot ? shade(a.metal, 0.35) : a.shoes, out);
  if (!robot) { c.fillStyle = '#ffffff99'; c.fillRect(-2.5, 3.2, 10, 1.3); }
  c.restore();
}

function drawArm(c, a, arm, back, prosthetic, holdCane) {
  const [sh, el, hand] = arm, robot = a.body === 'robot', out = robot ? ROBOT_OUT : OUT;
  const sk = back ? shade(robot ? a.metal : a.skin, 0.15) : robot ? a.metal : a.skin;
  if (robot) {
    seg(c, sh, el, 5.5, sk, out); seg(c, el, hand, 5, sk, out); dot(c, el[0], el[1], 3, shade(a.metal, 0.3), out, 1);
    dot(c, hand[0], hand[1], 3.6, shade(a.metal, 0.1), out);
  } else {
    seg(c, sh, el, 6.5, sk, out);
    seg(c, sh, lerp(sh, el, 0.55), 7.8, back ? shade(a.shirt, 0.15) : a.shirt, out);
    if (prosthetic) {
      seg(c, el, lerp(el, hand, 0.35), 6.5, '#4a4f5a', out); seg(c, lerp(el, hand, 0.35), hand, 4.2, '#c7ced8', out);
      dot(c, hand[0], hand[1], 3.6, '#8a93a3', out); dot(c, hand[0], hand[1], 1.3, '#55e6ff');
    } else {
      seg(c, el, hand, 6, sk, out);
      dot(c, hand[0], hand[1], 3.7, sk, out);
    }
  }
  if (holdCane) {
    // white cane with the red tip, resting on the ground ahead
    const tip = [hand[0] + 14, holdCane];
    c.lineCap = 'round'; c.strokeStyle = OUT; c.lineWidth = 3.4; c.beginPath(); c.moveTo(hand[0], hand[1]); c.lineTo(tip[0], tip[1]); c.stroke();
    c.strokeStyle = '#ffffff'; c.lineWidth = 1.8; c.stroke();
    const r = lerp(tip, hand, 0.18); c.strokeStyle = '#e8322a'; c.beginPath(); c.moveTo(tip[0], tip[1]); c.lineTo(r[0], r[1]); c.stroke();
  }
}

function drawTorso(c, a, sk) {
  const robot = a.body === 'robot', out = robot ? ROBOT_OUT : OUT;
  // neck
  rr(c, -1.5, -L.torso - 6, 7, 9, 2, robot ? shade(a.metal, 0.3) : a.skin, out);
  if (robot) {
    rr(c, -10, -L.torso - 1, 22, 27, 6, a.metal, out, 1.6);
    rr(c, -5, -L.torso + 5, 13, 11, 3, a.shirt, out, 1.1);
    dot(c, -1, -L.torso + 10.5, 1.6, a.light); dot(c, 3.5, -L.torso + 10.5, 1.6, '#ffd23f');
    rr(c, -10, -3, 22, 6, 3, shade(a.metal, 0.25), out, 1.2);
    ell(c, -4, -L.torso + 2, 4, 2, -0.3, '#ffffff55');
    return;
  }
  // shirt
  rr(c, -10, -L.torso - 1, 21, 25, 7, a.shirt, out, 1.6);
  c.fillStyle = tint(a.shirt, 0.25); c.beginPath(); c.ellipse(-4, -L.torso + 6, 3, 7, 0.1, 0, TAU); c.fill();
  c.strokeStyle = shade(a.shirt, 0.25); c.lineWidth = 2; c.beginPath(); c.arc(1.5, -L.torso - 1, 5, 0.15, Math.PI - 0.15); c.stroke();
  // waist / skirt
  if (a.bottom === 'skirt') {
    c.beginPath(); c.moveTo(-10, -6); c.lineTo(11, -6); c.lineTo(15, 8); c.quadraticCurveTo(0.5, 11, -14, 8); c.closePath();
    c.fillStyle = a.bottomColor; c.fill(); c.strokeStyle = out; c.lineWidth = 1.5; c.stroke();
    c.strokeStyle = shade(a.bottomColor, 0.2); c.lineWidth = 1; c.beginPath(); c.moveTo(-3, -5); c.lineTo(-5, 8); c.moveTo(5, -5); c.lineTo(7, 8); c.stroke();
  } else rr(c, -10, -6, 21, 8, 3, a.bottomColor, out, 1.5);
  void sk;
}

// ---------- head ----------
function hairBack(c, a, t) {
  const r = L.head, h = a.hairColor, out = OUT;
  c.fillStyle = h; c.strokeStyle = out; c.lineWidth = 1.5;
  switch (a.hair) {
    case 'afro': dot(c, -2, -4, r * 1.42, h, out, 1.6); break;
    case 'long': rr(c, -r - 3, -r * 0.6, r * 1.85, r * 1.85, 8, h, out, 1.5); break;
    case 'ponytail': {
      c.save(); c.translate(-r + 1, -7); c.rotate(0.5 + Math.sin(t * 6) * 0.15);
      ell(c, 0, 12, 6.5, 13, 0, h, out, 1.5); c.restore(); rr(c, -r - 1, -10, 6, 6, 2, '#ff5fa2', out, 1); break;
    }
    case 'braids':
      for (const bx of [-r + 1, r - 6]) for (let i = 0; i < 5; i++) dot(c, bx + Math.sin(t * 3 + i) * 0.6, 2 + i * 4.6, 3.4 - i * 0.1, h, out, 1.1);
      dot(c, -r + 1, 25, 2.4, '#ffd23f', out, 1); dot(c, r - 6, 25, 2.4, '#ff5fa2', out, 1);
      break;
    case 'puffs': dot(c, -r + 1, -r + 2, 9, h, out, 1.5); dot(c, r - 3, -r + 1, 9, h, out, 1.5); break;
    case 'bun': dot(c, -3, -r - 4, 8, h, out, 1.5); break;
    case 'curly': for (let i = 0; i < 9; i++) { const an = Math.PI * 0.8 + i * 0.22; dot(c, Math.cos(an) * (r + 1), Math.sin(an) * (r + 1) + 1, 5.6, h, out, 1.2); } break;
    default:
  }
}

function hairFront(c, a) {
  const r = L.head, h = a.hairColor, out = OUT;
  const cap = (k = 1.5, fringe = -5) => {
    c.beginPath(); c.arc(0, 0, r + k, Math.PI * 1.02, Math.PI * 1.98);
    c.lineTo(r - 1, fringe + 2); c.lineTo(r - 6, fringe - 1); c.lineTo(r - 9, fringe + 3); c.lineTo(r - 14, fringe); c.lineTo(-r + 6, fringe + 4); c.lineTo(-r - 0.5, 4);
    c.closePath(); c.fillStyle = h; c.fill(); c.strokeStyle = out; c.lineWidth = 1.5; c.stroke();
    c.fillStyle = '#ffffff30'; c.beginPath(); c.ellipse(-4, -r + 3, 6, 2.2, -0.3, 0, TAU); c.fill();
  };
  switch (a.hair) {
    case 'short': case 'long': case 'ponytail': case 'braids': case 'bun': cap(); break;
    case 'buzz': c.globalAlpha *= 0.7; cap(0.4, -9); c.globalAlpha /= 0.7; break;
    case 'puffs': cap(0.8, -8); break;
    case 'afro': for (let i = 0; i < 7; i++) { const an = Math.PI * 1.08 + i * 0.14; dot(c, Math.cos(an) * (r - 1), Math.sin(an) * (r - 1) + 2, 4.5, h); } break;
    case 'curly': for (let i = 0; i < 6; i++) { const an = Math.PI * 1.1 + i * 0.16; dot(c, Math.cos(an) * (r - 1), Math.sin(an) * (r - 1) + 2, 4.4, h, out, 1); } break;
    case 'mohawk':
      c.beginPath(); c.moveTo(-10, -r + 4);
      for (let i = 0; i < 5; i++) { const x = -10 + i * 5; c.lineTo(x + 2.5, -r - 9 + Math.abs(i - 2)); c.lineTo(x + 5, -r + 2); }
      c.closePath(); c.fillStyle = h; c.fill(); c.strokeStyle = out; c.lineWidth = 1.4; c.stroke(); break;
    default:
  }
}

function eyes(c, a, face, t, robot) {
  const blink = (t % 3.7) > 3.58 && face !== 'hurt' && face !== 'wow';
  const ex = [1, 11], ey = 0;
  if (robot) {
    rr(c, -10, -9, 28, 19, 6, '#14203a', ROBOT_OUT, 1.3);
    c.strokeStyle = a.light; c.fillStyle = a.light; c.lineWidth = 2.2; c.lineCap = 'round';
    for (const x of ex) {
      c.beginPath();
      if (blink || face === 'cheeks') { c.moveTo(x - 3, ey); c.lineTo(x + 3, ey); c.stroke(); }
      else if (face === 'hurt') { c.moveTo(x - 2.5, ey - 2.5); c.lineTo(x + 2.5, ey + 2.5); c.moveTo(x + 2.5, ey - 2.5); c.lineTo(x - 2.5, ey + 2.5); c.stroke(); }
      else if (face === 'happy' || face === 'open') { c.arc(x, ey + 1.5, 3, Math.PI * 1.1, Math.PI * 1.9); c.stroke(); }
      else if (face === 'sad') { c.moveTo(x - 3, ey - 1); c.lineTo(x + 3, ey + 1); c.stroke(); }
      else { rr(c, x - 2.4, ey - 3.2, 4.8, 6.4, 2, a.light); }
    }
    c.beginPath(); c.lineWidth = 1.8;
    if (face === 'open' || face === 'wow') { rr(c, 2, 5, 8, 3, 1.5, a.light); } else if (face === 'sad') { c.arc(6, 8.5, 3, Math.PI * 1.15, Math.PI * 1.85); c.stroke(); } else { c.moveTo(3, 6); c.lineTo(9, 6); c.stroke(); }
    return;
  }
  for (const x of ex) {
    if (face === 'hurt') {
      c.strokeStyle = OUT; c.lineWidth = 1.6; c.lineCap = 'round'; c.beginPath();
      c.moveTo(x - 2.6, ey - 2.6); c.lineTo(x + 2.6, ey + 2.6); c.moveTo(x + 2.6, ey - 2.6); c.lineTo(x - 2.6, ey + 2.6); c.stroke(); continue;
    }
    if (blink) { c.strokeStyle = OUT; c.lineWidth = 1.5; c.beginPath(); c.arc(x, ey, 3, 0.2, Math.PI - 0.2); c.stroke(); continue; }
    const big = face === 'wow' ? 1.15 : 1;
    ell(c, x, ey, 3.6 * big, 4.5 * big, 0, '#ffffff', OUT, 1.1);
    dot(c, x + 0.7, ey + 0.4, 2.8 * big, a.eyes); dot(c, x + 0.8, ey + 0.5, 1.4 * big, '#120c08'); dot(c, x + 1.6, ey - 1, 0.95, '#ffffff');
    if (a.body === 'girl') { c.strokeStyle = OUT; c.lineWidth = 1; c.beginPath(); c.moveTo(x + 3, ey - 3); c.lineTo(x + 4.6, ey - 4.6); c.moveTo(x + 3.6, ey - 1.8); c.lineTo(x + 5.3, ey - 2.6); c.stroke(); }
  }
  // brows
  c.strokeStyle = a.hair === 'none' || a.hair === 'buzz' ? shade(a.skin, 0.45) : shade(a.hairColor, 0.1); c.lineWidth = 1.4; c.lineCap = 'round';
  const bt = face === 'sad' ? 1.2 : face === 'focus' ? -1 : 0;
  c.beginPath(); c.moveTo(-2, -6.5 - bt * 0.3); c.lineTo(3, -7 + bt); c.moveTo(9, -7 + bt); c.lineTo(14, -6.5 - bt * 0.3); c.stroke();
}

function mouth(c, a, face) {
  const x = 6.5, y = 8.5;
  c.strokeStyle = OUT; c.lineWidth = 1.5; c.lineCap = 'round';
  // cheeks
  const blush = face === 'cheeks' ? 4.6 : 2.6;
  c.fillStyle = face === 'cheeks' ? '#ff7a8a77' : '#ff7a8a55';
  c.beginPath(); c.ellipse(-3.5, 6, blush, blush * 0.7, 0, 0, TAU); c.ellipse(15.5, 6, blush, blush * 0.7, 0, 0, TAU); c.fill();
  if (a.freckles) { c.fillStyle = shade(a.skin, 0.4); for (const [fx, fy] of [[-4, 3.5], [-2, 5], [-5.5, 5.5], [14, 3.5], [16, 5], [13, 5.5]]) { c.beginPath(); c.arc(fx, fy, 0.55, 0, TAU); c.fill(); } }
  // nose
  c.lineWidth = 1.2; c.beginPath(); c.arc(7.5, 3.6, 1.6, -0.3, 1.6); c.stroke(); c.lineWidth = 1.5;
  c.beginPath();
  switch (face) {
    case 'open': c.moveTo(x - 4, y - 1); c.quadraticCurveTo(x, y + 6, x + 4, y - 1); c.closePath(); c.fillStyle = '#7a2a2a'; c.fill(); c.stroke();
      c.fillStyle = '#ff7a7a'; c.beginPath(); c.ellipse(x, y + 2.4, 2, 1, 0, 0, TAU); c.fill(); break;
    case 'wow': ell(c, x, y + 1, 2.2, 2.8, 0, '#7a2a2a', OUT, 1.3); break;
    case 'sad': c.arc(x, y + 3, 3.2, Math.PI * 1.15, Math.PI * 1.85); c.stroke(); break;
    case 'hurt': c.moveTo(x - 3.5, y + 1); for (let i = 1; i <= 4; i++) c.lineTo(x - 3.5 + i * 1.75, y + 1 + (i % 2 ? -1.2 : 0)); c.stroke(); break;
    case 'cheeks': c.moveTo(x - 1.5, y + 0.5); c.lineTo(x + 1.5, y + 0.5); c.stroke(); break;
    case 'focus': c.moveTo(x - 2.5, y); c.lineTo(x + 2.5, y + 0.4); c.stroke(); break;
    default: c.arc(x, y - 1.5, 3.4, 0.25, Math.PI - 0.25); c.stroke();
  }
}

function headwear(c, a) {
  const r = L.head, col = a.headColor, out = a.body === 'robot' ? ROBOT_OUT : OUT;
  switch (a.head) {
    case 'cap':
      c.beginPath(); c.arc(0, -2, r + 1.5, Math.PI * 1.03, Math.PI * 1.97); c.closePath(); c.fillStyle = col; c.fill(); c.strokeStyle = out; c.lineWidth = 1.5; c.stroke();
      c.beginPath(); c.moveTo(r - 4, -5); c.quadraticCurveTo(r + 10, -6, r + 12, -3); c.lineTo(r - 4, -2); c.closePath(); c.fillStyle = shade(col, 0.15); c.fill(); c.stroke();
      dot(c, 0, -r - 2.5, 1.8, tint(col, 0.3), out, 1); break;
    case 'bow':
      c.save(); c.translate(-6, -r + 1); c.rotate(-0.3);
      c.beginPath(); c.moveTo(0, 0); c.lineTo(-8, -6); c.lineTo(-8, 6); c.closePath(); c.moveTo(0, 0); c.lineTo(8, -6); c.lineTo(8, 6); c.closePath();
      c.fillStyle = col; c.fill(); c.strokeStyle = out; c.lineWidth = 1.3; c.stroke(); dot(c, 0, 0, 2.6, shade(col, 0.15), out, 1.2); c.restore(); break;
    case 'crown':
      c.beginPath(); c.moveTo(-10, -r + 1); c.lineTo(-11, -r - 9); c.lineTo(-5, -r - 3); c.lineTo(0, -r - 11); c.lineTo(5, -r - 3); c.lineTo(11, -r - 9); c.lineTo(10, -r + 1); c.closePath();
      c.fillStyle = '#ffd23f'; c.fill(); c.strokeStyle = out; c.lineWidth = 1.4; c.stroke(); dot(c, 0, -r - 3, 1.8, col); break;
    case 'headphones':
      c.strokeStyle = out; c.lineWidth = 5.2; c.beginPath(); c.arc(-1, -1, r + 2.5, Math.PI * 1.05, Math.PI * 1.85); c.stroke();
      c.strokeStyle = col; c.lineWidth = 3; c.stroke();
      rr(c, -r - 3, -6, 9, 14, 4, col, out, 1.5); rr(c, -r - 1, -3, 4, 8, 2, tint(col, 0.35)); break;
    default:
  }
}

function head(c, a, face, t) {
  const r = L.head, robot = a.body === 'robot';
  if (robot) {
    c.strokeStyle = ROBOT_OUT; c.lineWidth = 1.6; c.beginPath(); c.moveTo(0, -r); c.lineTo(0, -r - 8); c.stroke();
    dot(c, 0, -r - 9, 3, (t % 1.2) < 0.6 ? a.light : tint(a.light, 0.5), ROBOT_OUT, 1.2);
    rr(c, -r - 1, -r + 1, 2 * r + 2, 2 * r - 2, 10, a.metal, ROBOT_OUT, 1.8);
    dot(c, -r - 1, 1, 3.4, shade(a.metal, 0.3), ROBOT_OUT, 1.2);
    ell(c, -6, -r + 6, 7, 2.6, -0.2, '#ffffff55');
    eyes(c, a, face, t, true);
    headwear(c, a);
    return;
  }
  if (a.head === 'hijab') {
    const col = a.headColor;
    c.beginPath(); c.moveTo(-r - 4, 0); c.quadraticCurveTo(-r - 6, r + 14, 0, r + 16); c.quadraticCurveTo(r + 8, r + 12, r + 3, 4); c.arc(0, -1, r + 4, 0.1, Math.PI, true); c.closePath();
    c.fillStyle = col; c.fill(); c.strokeStyle = OUT; c.lineWidth = 1.6; c.stroke();
    ell(c, 4, 2, r - 3, r - 1.5, 0, a.skin, OUT, 1.4);
    c.strokeStyle = shade(col, 0.18); c.lineWidth = 1.2; c.beginPath(); c.arc(4, 2, r, Math.PI * 1.1, Math.PI * 1.9); c.stroke();
    eyes(c, a, face, t, false); mouth(c, a, face);
    if (a.glasses) glasses(c);
    return;
  }
  hairBack(c, a, t);
  dot(c, 0, 0, r, a.skin, OUT, 1.7);
  // ear (the far side is hidden in this 3/4 view)
  dot(c, -r + 3, 2, 4, a.skin, OUT, 1.3); c.strokeStyle = shade(a.skin, 0.25); c.lineWidth = 1; c.beginPath(); c.arc(-r + 3, 2, 2, -1, 1.5); c.stroke();
  if (a.hearingAid) { c.strokeStyle = OUT; c.lineWidth = 3.6; c.lineCap = 'round'; c.beginPath(); c.arc(-r + 1, 1, 4.5, Math.PI * 0.6, Math.PI * 1.45); c.stroke(); c.strokeStyle = '#2f9be0'; c.lineWidth = 2; c.stroke(); }
  ell(c, -5, -r + 5, 6, 2.5, -0.3, '#ffffff33');
  eyes(c, a, face, t, false); mouth(c, a, face);
  hairFront(c, a);
  if (a.glasses) glasses(c);
  headwear(c, a);
}

function glasses(c) {
  c.strokeStyle = '#1f1a30'; c.lineWidth = 1.5;
  c.beginPath(); c.arc(1, 0, 5.2, 0, TAU); c.moveTo(16.2, 0); c.arc(11, 0, 5.2, 0, TAU); c.moveTo(6.2, -0.5); c.lineTo(5.8, -0.5); c.stroke();
  c.beginPath(); c.moveTo(6.2, -1); c.quadraticCurveTo(6, -2.5, 5.8, -1); c.stroke();
  c.beginPath(); c.moveTo(-4.2, -0.5); c.lineTo(-L.head + 3, -1.5); c.stroke();
  c.fillStyle = '#bfe8ff33'; c.beginPath(); c.arc(1, 0, 5, 0, TAU); c.arc(11, 0, 5, 0, TAU); c.fill();
}

// ---------- wheelchair ----------
const WHEEL_R = 15;
function chairBack(c) {
  c.lineCap = 'round';
  c.strokeStyle = OUT; c.lineWidth = 4.6; c.beginPath(); c.moveTo(-9, -28); c.lineTo(-7, 2); c.lineTo(17, 2); c.lineTo(18, 14); c.stroke();
  c.strokeStyle = '#5a6578'; c.lineWidth = 2.6; c.stroke();
  rr(c, -10, 0, 25, 4.5, 2, '#2f3a52', OUT, 1.2);
}
function chairFront(c, t, rolling) {
  const cx = -2, cy = 14 - WHEEL_R + 14, r = WHEEL_R;
  dot(c, 20, 23, 3.6, '#2b2b33', OUT, 1.2);                              // caster
  c.lineWidth = 3.2; c.strokeStyle = OUT; c.beginPath(); c.arc(cx, cy, r, 0, TAU); c.stroke();
  c.strokeStyle = '#30343c'; c.lineWidth = 2.2; c.stroke();
  c.strokeStyle = '#c7ced8'; c.lineWidth = 1.1; c.beginPath(); c.arc(cx, cy, r - 3, 0, TAU); c.stroke();
  const sp = rolling ? t * 9 : 0;
  c.beginPath(); for (let i = 0; i < 6; i++) { const an = sp + i * Math.PI / 3; c.moveTo(cx, cy); c.lineTo(cx + Math.cos(an) * (r - 3), cy + Math.sin(an) * (r - 3)); } c.stroke();
  dot(c, cx, cy, 2.4, '#5a6578', OUT, 1);
}

// ---------- main entry points ----------
export function drawAvatar(cx, avatarIn, opts = {}) {
  const a = normalizeAvatar(avatarIn);
  const { x = 0, y = 0, size = 100, t = 0, dir = 1, alpha = 1, shadow = true } = opts;
  let name = opts.pose || 'stand';
  const chair = a.mobility === 'wheelchair' && name !== 'swim';
  if (chair && name === 'roll') name = 'duck';
  const p = pose(name, t, opts);
  if (opts.face) p.face = opts.face;
  if (chair) {
    p.legs = [[1.42, -1.42], [1.5, -1.5]];
    if (name === 'run') { const s = Math.sin(t * 7); p.arms = [[0.3 + 0.45 * s, 0.5], [0.3 + 0.45 * s, 0.5]]; p.lean = 0.12; }
    if (name === 'duck') p.lean = 0.75;
  }
  const sk = skeleton(p, chair);
  const u = size / 100;

  cx.save();
  cx.globalAlpha *= alpha;
  cx.translate(x, y);
  if (shadow && name !== 'swim') { cx.fillStyle = 'rgba(0,0,0,.18)'; cx.beginPath(); cx.ellipse(0, 0, size * 0.2, size * 0.035, 0, 0, TAU); cx.fill(); }
  cx.scale(u * (dir < 0 ? -1 : 1), u);

  if (name === 'swim') { cx.rotate(Math.PI / 2); cx.translate(0, 10); }
  else if (name === 'roll') { cx.translate(0, -24); cx.rotate(p.spin); cx.translate(0, 8); }
  else if (chair) {
    // hips sit on the seat; the big wheel touches the ground
    cx.translate(0, -(2 * WHEEL_R) - p.lift);
    if (name === 'jump') { cx.translate(-2, 28); cx.rotate(-0.28); cx.translate(2, -28); }
  } else {
    const low = Math.max(...sk.legs.map(l => l[2][1])) + 4.6;
    cx.translate(0, -low - p.lift);
  }

  const leg = a.body !== 'robot' && a.mobility === 'legProsthesis', armP = a.body !== 'robot' && a.mobility === 'armProsthesis';
  const cane = a.mobility === 'cane' && ['stand', 'run', 'sad', 'grab', 'sit'].includes(name);
  const ground = chair ? 2 * WHEEL_R : Math.max(...sk.legs.map(l => l[2][1])) + 4.6;

  if (chair) chairBack(cx);
  drawArm(cx, a, sk.arms[0], true, false, false);
  drawLeg(cx, a, sk.legs[0], true, false);
  cx.save(); cx.rotate(-p.lean); drawTorso(cx, a); cx.restore();
  drawLeg(cx, a, sk.legs[1], false, leg);
  if (chair) chairFront(cx, t, name === 'run');
  // a raised front arm goes behind the head, so it never covers the face
  const raised = Math.abs(p.arms[1][0]) > 1.7 && name !== 'swim';
  if (raised) drawArm(cx, a, sk.arms[1], false, armP, 0);
  cx.save(); cx.translate(sk.head[0], sk.head[1]); cx.rotate(-p.lean * 0.6 + p.tilt); head(cx, a, p.face, t); cx.restore();
  if (!raised) drawArm(cx, a, sk.arms[1], false, armP, cane ? ground : 0);
  cx.restore();
}

/** A portrait of the head (menus, HUD, profile list). x, y = centre; size = width in px. */
export function drawHead(cx, avatarIn, { x = 0, y = 0, size = 60, face = 'happy', t = 0, dir = 1 } = {}) {
  const a = normalizeAvatar(avatarIn), u = size / 52;
  cx.save(); cx.translate(x, y); cx.scale(u * (dir < 0 ? -1 : 1), u); cx.translate(-2, 3);
  head(cx, a, face, t);
  cx.restore();
}
