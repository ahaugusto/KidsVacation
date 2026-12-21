// The explorer on the map is the player's own character (made on the games page and kept
// by shared/avatar). This adapter picks the pose for each moment of the trip.
// (x, y) = point between the feet; size = height in px; facing = -1|1.
import { drawAvatar } from '../../shared/avatar/index.js';

/** pose: 'walk' (moving on land), 'stand', 'boat' (sitting in the boat), 'hello' (cheering inside a country). */
export function drawPlayer(cx, avatar, x, y, size, { facing = 1, pose = 'stand', time = 0 } = {}) {
  const name = { walk: 'run', stand: 'stand', boat: 'sit', hello: 'cheer' }[pose] || 'stand';
  drawAvatar(cx, avatar, { x, y, size, dir: facing, pose: name, t: time, shadow: pose !== 'boat' });
}

/** A little boat under the explorer when they are on the sea. */
export function drawBoat(cx, x, y, size, { facing = 1, time = 0 } = {}) {
  const u = size / 10, rock = Math.sin(time * 2.4) * 0.06;
  cx.save(); cx.translate(x, y); cx.rotate(rock); cx.scale(facing, 1);
  cx.fillStyle = '#fff'; cx.beginPath(); cx.moveTo(u * 0.5, -u * 13); cx.lineTo(u * 0.5, -u * 4.6); cx.lineTo(u * 4.2, -u * 4.6); cx.closePath(); cx.fill();
  cx.strokeStyle = '#6b4a2b'; cx.lineWidth = u * 0.4; cx.beginPath(); cx.moveTo(u * 0.3, -u * 13.3); cx.lineTo(u * 0.3, -u * 2); cx.stroke();
  cx.fillStyle = '#e63946'; cx.beginPath(); cx.moveTo(u * 0.3, -u * 13.3); cx.lineTo(u * 2, -u * 12.7); cx.lineTo(u * 0.3, -u * 12.1); cx.fill();
  cx.restore();
}

export function drawHull(cx, x, y, size, { facing = 1, time = 0 } = {}) {
  const u = size / 10, rock = Math.sin(time * 2.4) * 0.06;
  cx.save(); cx.translate(x, y); cx.rotate(rock); cx.scale(facing, 1);
  cx.fillStyle = '#8b5a2b'; cx.beginPath(); cx.moveTo(-u * 4.5, -u * 2.6); cx.lineTo(u * 4.8, -u * 2.6); cx.quadraticCurveTo(u * 4, u * 0.4, u * 2.5, u * 0.4); cx.lineTo(-u * 3, u * 0.4); cx.quadraticCurveTo(-u * 4.4, u * 0.2, -u * 4.5, -u * 2.6); cx.fill();
  cx.fillStyle = '#5e3b1a'; cx.fillRect(-u * 4.3, -u * 2.6, u * 9, u * 0.5);
  cx.strokeStyle = 'rgba(255,255,255,.8)'; cx.lineWidth = u * 0.35; cx.beginPath();
  for (let i = -1; i <= 1; i += 2) { cx.moveTo(i * u * 5.5, u * 0.4); cx.quadraticCurveTo(i * u * 6.5, -u * 0.2 + Math.sin(time * 4) * u * 0.2, i * u * 7.5, u * 0.4); }
  cx.stroke();
  cx.restore();
}
