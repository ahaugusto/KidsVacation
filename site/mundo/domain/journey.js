// The rules of the trip, without drawing or sound: where the explorer is, which country they
// are visiting, which facts they have opened, the passport and the missions.
// It only emits events on the bus (Observer); game.js turns them into pictures and speech.
//
// Events: 'arrive' {country}  'leave' {country}  'enter' {country, topics, mission}
//         'fact' {country, topic, first}  'stamp' {country, total}  'exit' {country}
//         'mission' {target}  'missionDone' {target, stars}  'missionWrong' {country, target}
//         'hint' {target}
import { ATLAS } from '../data/atlas.js';

export const RICH_TOPICS = ['lang', 'regions', 'food', 'party', 'place', 'animal', 'fun'];
export const BASIC_TOPICS = ['where', 'capital', 'lang'];
export const ENTER_DWELL = 1.6;  // seconds standing still on a country before going in
export const HINT_AFTER = 25;    // seconds of a mission before the compass hint shows

export const topicsOf = id => (ATLAS[id] ? RICH_TOPICS : BASIC_TOPICS);

export class Journey {
  /**
   * @param {{bus, rng, store, index}} deps index = CountryIndex; store keeps 'stamps' and 'seen'.
   */
  constructor({ bus, rng, store, index }) {
    Object.assign(this, { bus, rng, store, index });
    this.stamps = new Set(store.get('stamps', []));
    this.seen = store.get('seen', {});
    this.stars = store.get('stars', 0);
    this.reset();
  }

  reset() {
    this.scene = 'map';      // 'map' | 'visit'
    this.here = null;        // country under the explorer
    this.visiting = null;    // country being visited
    this.dwell = 0;          // seconds standing still on `here`
    this.armed = true;       // false right after leaving a country, until the explorer moves
    this.mission = null;     // { target, time, hinted }
    this.quest = false;
  }

  // ---------- map ----------
  /** Called every frame on the map with where the explorer is and whether they are walking. */
  walk(dt, x, y, moving) {
    if (this.scene !== 'map') return;
    const c = this.index.at(x, y);
    if (c !== this.here) {
      if (this.here) this.bus.emit('leave', { country: this.here });
      this.here = c; this.dwell = 0;
      if (c) this.bus.emit('arrive', { country: c });
    }
    if (moving) { this.armed = true; this.dwell = 0; } else if (c && this.armed) this.dwell += dt;
    if (this.mission) {
      this.mission.time += dt;
      if (!this.mission.hinted && this.mission.time > HINT_AFTER) { this.mission.hinted = true; this.bus.emit('hint', { target: this.mission.target }); }
    }
    if (c && this.armed && this.dwell >= ENTER_DWELL) this.enter(c);
  }

  /** 0..1, how close the explorer is to going into the country they stand on. */
  get enterProgress() { return this.here && this.armed ? Math.min(1, this.dwell / ENTER_DWELL) : 0; }

  enter(country = this.here) {
    if (!country || this.scene !== 'map') return;
    this.scene = 'visit'; this.visiting = country; this.dwell = 0;
    let mission = null;
    if (this.mission) {
      if (this.mission.target.id === country.id) {
        mission = 'done'; this.stars++; this.store.set('stars', this.stars);
        this.bus.emit('missionDone', { target: country, stars: this.stars }); this.mission = null;
      } else mission = 'wrong';
    }
    this.bus.emit('enter', { country, topics: topicsOf(country.id), mission });
    if (mission === 'wrong') this.bus.emit('missionWrong', { country, target: this.missionTarget });
  }

  get missionTarget() { return this.mission?.target || null; }

  // ---------- visit ----------
  seenTopics(id) { return this.seen[id] || []; }

  open(topic) {
    const c = this.visiting; if (!c || !topicsOf(c.id).includes(topic)) return;
    const list = this.seenTopics(c.id), first = !list.includes(topic);
    if (first) { this.seen[c.id] = [...list, topic]; this.store.set('seen', this.seen); }
    this.bus.emit('fact', { country: c, topic, first });
    if (first && !this.stamps.has(c.id) && topicsOf(c.id).every(t => this.seen[c.id].includes(t))) {
      this.stamps.add(c.id); this.store.set('stamps', [...this.stamps]);
      this.bus.emit('stamp', { country: c, total: this.stamps.size });
    }
  }

  exit() {
    if (this.scene !== 'visit') return;
    const c = this.visiting;
    this.scene = 'map'; this.visiting = null; this.armed = false; this.dwell = 0;
    this.bus.emit('exit', { country: c });
    if (this.quest && !this.mission) this.nextMission();
  }

  // ---------- missions ----------
  startQuest(on) {
    this.quest = on; this.mission = null;
    if (on) this.nextMission();
  }

  nextMission() {
    const ids = Object.keys(ATLAS).filter(id => this.index.get(id) && id !== this.visiting?.id && id !== this.here?.id);
    const fresh = ids.filter(id => !this.stamps.has(id));
    const target = this.index.get(this.rng.pick(fresh.length ? fresh : ids));
    this.mission = { target, time: 0, hinted: false };
    this.bus.emit('mission', { target });
  }
}
