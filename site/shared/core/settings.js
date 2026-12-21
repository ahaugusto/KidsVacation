import { EventBus } from './events.js';

// Settings = a schema of defaults + persistence + change notifications.
// Each key says where it lives: the game's own storage or the site-wide shared one.
//   new Settings({ level: { def: 0 }, music: { def: .5, shared: true } }, { own, shared })
export class Settings {
  #values = {};
  #schema;
  #stores;
  #bus = new EventBus();

  constructor(schema, stores) {
    this.#schema = schema;
    this.#stores = stores;
    for (const [key, spec] of Object.entries(schema)) this.#values[key] = this.#store(key).get(key, spec.def);
  }

  #store(key) { return this.#schema[key]?.shared ? this.#stores.shared : this.#stores.own; }

  get(key) { return this.#values[key]; }
  all() { return { ...this.#values }; }

  set(key, value) {
    if (!(key in this.#schema)) throw new Error(`Unknown setting "${key}"`);
    if (this.#values[key] === value) return;
    this.#values[key] = value;
    this.#store(key).set(key, value);
    this.#bus.emit(key, value);
    this.#bus.emit('*change', { key, value });
  }

  /** Called with the new value whenever `key` changes. Returns unsubscribe. */
  onChange(key, fn) { return this.#bus.on(key, fn); }
}
