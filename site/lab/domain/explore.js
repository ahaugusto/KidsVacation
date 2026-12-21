// Discovery Lab rules: which things exist at each level, which one the magnifier is over,
// what has been discovered, and when a place is complete. No DOM, canvas or audio here:
// everything is told to the rest of the game through events on the bus.
//
// Coordinates: every scene is a 16:9 box; u (0..1) runs left to right and v (0..1) top to bottom.
//
// Events
//   enter    { scene, items, layer }       a place was opened
//   hub      {}                            back in the lab
//   layer    { layer }                     body layer changed
//   discover { item, first, found, total } the magnifier stayed over a thing long enough
//   complete { scene }                     the last thing of a place was found (first time only)
//   all      {}                            every place is complete
import { Dwell } from '../../shared/core/dwell.js';

export const DWELL = [0.8, 1.0, 1.2];       // seconds over a thing, by level
export const REACH = 1.25;                  // how far around a thing's radius still counts

/** Items visible at `level`, after the random draw of a scene with `slots`. */
export function visibleItems(scene, level) {
  const base = scene.build ? scene.build(level) : scene.items;
  return base.filter(it => (it.min || 0) <= level);
}

/**
 * Random scenes (animals): every visit puts a different set of creatures in the slots.
 * Each slot has a zone; a creature only goes to a slot of its own zone, and never twice.
 * At level L only slots with min <= L are used.
 */
export function drawCreatures(scene, level, rng) {
  const used = new Set(), out = [];
  for (const slot of scene.slots) {
    if ((slot.min || 0) > level) continue;
    const options = scene.pool.filter(c => c.zone === slot.zone && !used.has(c.id));
    if (!options.length) continue;
    const c = rng.pick(options); used.add(c.id);
    out.push({ ...c, u: slot.u, v: slot.v, r: slot.r || c.r || 0.045, min: 0 });
  }
  return out;
}

/** The thing whose centre is closest to (u, v) within its reach; v is scaled to the box (16:9). */
export function itemAt(items, u, v, layer) {
  let best = null, bd = Infinity;
  for (const it of items) {
    if (it.layer && layer && it.layer !== layer) continue;
    const du = (u - it.u) * 16 / 9, dv = v - it.v, d = Math.hypot(du, dv);
    const reach = (it.r || 0.04) * 16 / 9 * REACH;
    if (d < reach && d < bd) { bd = d; best = it; }
  }
  return best;
}

export class Exploration {
  /**
   * @param {{bus, rng, scenes: object[], level: () => number, found?: Record<string,string[]>}} deps
   * `found` is the saved progress: scene id -> ids already discovered.
   */
  constructor({ bus, rng, scenes, level, found = {} }) {
    Object.assign(this, { bus, rng, scenes, level });
    this.found = Object.fromEntries(scenes.map(s => [s.id, new Set(found[s.id] || [])]));
    this.scene = null; this.items = []; this.layer = null; this.current = null;
    this.dwell = new Dwell(DWELL[0]);
  }

  get state() { return this.scene ? 'scene' : 'hub'; }
  sceneById(id) { return this.scenes.find(s => s.id === id); }

  /** Items of a scene at the current level (random scenes: the fixed part only, for counting). */
  itemsOf(scene) { return scene.pool ? scene.slots.filter(s => (s.min || 0) <= this.level()) : visibleItems(scene, this.level()); }

  /** { found, total } for a scene at the current level. Random scenes count kinds of creature met. */
  progress(id) {
    const s = this.sceneById(id), f = this.found[id];
    if (s.pool) { const total = s.pool.length; return { found: Math.min(f.size, total), total }; }
    const items = this.itemsOf(s);
    return { found: items.filter(it => f.has(it.id)).length, total: items.length };
  }

  isComplete(id) { const p = this.progress(id); return p.total > 0 && p.found >= p.total; }

  enter(id) {
    const s = this.sceneById(id); if (!s) return;
    this.scene = s; this.current = null; this.dwell.reset();
    this.items = s.pool ? drawCreatures(s, this.level(), this.rng) : visibleItems(s, this.level());
    this.layer = s.layers ? s.layers[0].id : null;
    this.bus.emit('enter', { scene: s, items: this.items, layer: this.layer });
  }

  leave() { if (!this.scene) return; this.scene = null; this.items = []; this.current = null; this.dwell.reset(); this.bus.emit('hub', {}); }

  setLayer(layer) {
    if (!this.scene?.layers || layer === this.layer) return;
    this.layer = layer; this.dwell.reset(); this.current = null;
    this.bus.emit('layer', { layer });
  }

  /** Items reachable now (in the current layer). */
  get here() { return this.items.filter(it => !it.layer || it.layer === this.layer); }

  /** The magnifier is at (u, v) in scene coordinates, or null when no hand is seen. */
  update(dt, at) {
    if (!this.scene) return;
    const it = at ? itemAt(this.items, at.u, at.v, this.layer) : null;
    this.current = it;
    const fired = this.dwell.update(dt, it?.id ?? null, DWELL[this.level()] ?? DWELL[0]);
    if (fired) this.discover(it);
  }

  /** A tap (finger/mouse) right on a thing discovers it at once. Returns the item or null. */
  tap(u, v) {
    if (!this.scene) return null;
    const it = itemAt(this.items, u, v, this.layer);
    if (it) { this.dwell.reset(); this.dwell.spent = it.id; this.discover(it); }
    return it;
  }

  /** Dwell progress 0..1 over the current item. */
  get focus() { return this.current ? this.dwell.progress : 0; }

  discover(it) {
    const id = this.scene.id, f = this.found[id], wasComplete = this.isComplete(id), allBefore = this.allComplete();
    const first = !f.has(it.id); f.add(it.id);
    const { found, total } = this.progress(id);
    this.bus.emit('discover', { item: it, first, found, total, scene: this.scene });
    if (first && !wasComplete && this.isComplete(id)) this.bus.emit('complete', { scene: this.scene });
    if (first && !allBefore && this.allComplete()) this.bus.emit('all', {});
  }

  allComplete() { return this.scenes.every(s => this.isComplete(s.id)); }

  /** Undiscovered items in the current layer (for hints). */
  missing() { const f = this.found[this.scene?.id]; return f ? this.here.filter(it => !f.has(it.id)) : []; }

  /** Saved form of the progress. */
  save() { return Object.fromEntries(Object.entries(this.found).map(([k, v]) => [k, [...v]])); }
}
