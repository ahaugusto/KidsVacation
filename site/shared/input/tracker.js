// CameraTracker: per frame, runs the right model for the chosen mode and reports pointers.
// Strategy pattern: 'body' and 'hands' are two strategies with the same shape
//   { model: 'pose'|'hands', detect(model, video, now) -> raw, pointers(raw, size, opts) -> [{id,x,y}], preview(raw) }
// so a game that wants a new mode (e.g. head tilt) adds a strategy without touching the tracker.
// Extras: models a game needs besides the pointers (e.g. the face, to see the mouth). They run
// every `every` frames next to the main strategy and their raw result is handed to the game.
import { wristPointers, palmPointers, faceSample } from './mappers.js';

export const STRATEGIES = {
  body: {
    model: 'pose',
    detect: (m, video, now) => m.detectForVideo(video, now).landmarks?.[0],
    pointers: (lm, { vw, vh }, opts) => wristPointers(lm, vw, vh, opts),
    preview: lm => ({ pose: lm, hands: [] }),
    found: lm => !!lm
  },
  hands: {
    model: 'hands',
    detect: (m, video, now) => m.detectForVideo(video, now),
    pointers: (res, _size, opts) => palmPointers(res, opts),
    preview: res => ({ pose: null, hands: res?.landmarks || [] }),
    found: res => !!res?.landmarks?.length
  }
};

export const EXTRAS = {
  face: { model: 'face', every: 2, detect: (m, video, now) => faceSample(m.detectForVideo(video, now)) }
};

export class CameraTracker {
  /** @param {{camera, vision, getMode: () => string, getOptions: () => object, getExtras?: () => string[], onLost?: (mode) => void, lostFrames?: number}} deps */
  constructor({ camera, vision, getMode, getOptions, getExtras = () => [], onLost, lostFrames = 60 }) {
    Object.assign(this, { camera, vision, getMode, getOptions, getExtras, onLost, lostFrames });
    this.lost = 0;
    this.last = null;
    this.frame = 0;
    this.extra = {};
  }

  get strategy() { return STRATEGIES[this.getMode()]; }
  async load() {
    await this.vision.load(this.strategy.model);
    for (const name of this.getExtras()) await this.vision.load(EXTRAS[name].model);
  }
  get loaded() { return this.vision.has(this.strategy.model); }

  /** Returns null when there is no new frame; otherwise { pointers, preview, found }. */
  poll(now = performance.now()) {
    const s = this.strategy;
    if (!s || !this.loaded || !this.camera.hasNewFrame()) return null;
    const raw = s.detect(this.vision.get(s.model), this.camera.video, now);
    const found = s.found(raw);
    if (found) this.lost = 0; else if (++this.lost === this.lostFrames) this.onLost?.(this.getMode());
    this.frame++;
    const names = this.getExtras();
    for (const name of Object.keys(this.extra)) if (!names.includes(name)) delete this.extra[name];
    for (const name of names) {
      const x = EXTRAS[name];
      if (this.vision.has(x.model) && this.frame % x.every === 0) this.extra[name] = x.detect(this.vision.get(x.model), this.camera.video, now);
    }
    const preview = { ...s.preview(raw), face: this.extra.face?.mouth };
    return (this.last = { found, raw, preview, extra: this.extra, pointers: found ? s.pointers(raw, this.camera.size, this.getOptions()) : [] });
  }
}
