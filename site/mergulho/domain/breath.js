// BreathSensor: turns what the camera sees of the mouth into the diving game's breath.
// Pure (no MediaPipe, no DOM): it receives one sample per frame, { jaw, puff } in 0..1
// (FaceLandmarker blendshapes jawOpen / cheekPuff), or null when no face is seen.
//
//   mouth wide open  → the lungs fill (inhale 0 → 1 in `fillSeconds`)
//   full, then mouth closed for `closeSeconds` → 'dive' (the diver goes under, holding the breath)
//   mouth opens while under water → `leaking` (bubbles come out, the air runs out faster)
// Closing the mouth before the lungs are full slowly empties them: a real deep breath is needed.
export const BREATH = { openAt: 0.32, closeAt: 0.14, fillSeconds: 1.1, full: 0.8, closeSeconds: 0.2, leakSeconds: 0.25, emptyPerSecond: 0.5 };

export class BreathSensor {
  constructor(opts = {}) {
    this.o = { ...BREATH, ...opts };
    this.reset();
  }

  reset() { this.inhale = 0; this.open = false; this.openFor = 0; this.closedFor = 0; this.seen = false; this.leaking = false; this.puff = 0; }

  /** @returns {'dive'|null} */
  update(dt, sample) {
    const o = this.o;
    this.seen = !!sample;
    if (!sample) { this.open = false; this.leaking = false; this.inhale = Math.max(0, this.inhale - dt * o.emptyPerSecond); return null; }
    this.puff = sample.puff || 0;
    // hysteresis: open above openAt, closed again only below closeAt (puffed cheeks count as closed)
    const jaw = sample.jaw || 0;
    this.open = this.open ? jaw > o.closeAt && this.puff < 0.5 : jaw > o.openAt;
    if (this.open) {
      this.openFor += dt; this.closedFor = 0;
      this.inhale = Math.min(1, this.inhale + dt / o.fillSeconds);
      this.leaking = this.openFor >= o.leakSeconds;
      return null;
    }
    this.openFor = 0; this.leaking = false; this.closedFor += dt;
    if (this.inhale >= o.full && this.closedFor >= o.closeSeconds) { this.inhale = 0; return 'dive'; }
    if (this.inhale < o.full) this.inhale = Math.max(0, this.inhale - dt * o.emptyPerSecond);
    return null;
  }
}
