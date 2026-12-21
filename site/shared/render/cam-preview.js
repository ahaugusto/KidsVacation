// The small mirrored camera picture in the corner, with the detected skeleton on top.
export const HAND_BONES = [[0, 1], [1, 2], [2, 3], [3, 4], [0, 5], [5, 6], [6, 7], [7, 8], [5, 9], [9, 10], [10, 11], [11, 12], [9, 13], [13, 14], [14, 15], [15, 16], [13, 17], [0, 17], [17, 18], [18, 19], [19, 20]];
export const UPPER_BODY_BONES = [[11, 12], [11, 13], [13, 15], [12, 14], [14, 16], [11, 23], [12, 24], [23, 24]];
export const FULL_BODY_BONES = [...UPPER_BODY_BONES, [23, 25], [25, 27], [24, 26], [26, 28]];

export class CamPreview {
  constructor(canvas, { bones = UPPER_BODY_BONES, color = '#ffd23f' } = {}) {
    this.canvas = canvas; this.cx = canvas.getContext('2d'); this.bones = bones; this.color = color; this.visible = false;
  }

  show(on) { this.visible = on; this.canvas.classList.toggle('show', on); }

  draw(video, { pose, hands, face } = {}) {
    if (!this.visible || !video) return;
    // keep the camera's own shape (phones standing up give tall pictures)
    const vw = video.videoWidth, vh = video.videoHeight;
    if (vw && vh && Math.abs(this.canvas.height - Math.round(this.canvas.width * vh / vw)) > 1) this.canvas.height = Math.round(this.canvas.width * vh / vw);
    const c = this.cx, w = this.canvas.width, h = this.canvas.height;
    c.save(); c.translate(w, 0); c.scale(-1, 1);
    c.drawImage(video, 0, 0, w, h);
    c.strokeStyle = this.color; c.lineWidth = 3; c.beginPath();
    for (const hand of hands || []) for (const [a, b] of HAND_BONES) { c.moveTo(hand[a].x * w, hand[a].y * h); c.lineTo(hand[b].x * w, hand[b].y * h); }
    if (pose) for (const [a, b] of this.bones) { c.moveTo(pose[a].x * w, pose[a].y * h); c.lineTo(pose[b].x * w, pose[b].y * h); }
    c.stroke();
    if (face?.length) { c.strokeStyle = '#5af0ff'; c.beginPath(); face.forEach((p, i) => (i ? c.lineTo(p.x * w, p.y * h) : c.moveTo(p.x * w, p.y * h))); c.closePath(); c.stroke(); }
    c.restore();
  }
}
