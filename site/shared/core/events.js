// Observer pattern: a tiny synchronous event bus.
// Domain code emits facts ("hit", "gameover"); presentation, audio and voice subscribe.
// The domain never imports the presentation, so rules stay testable without a browser.
export class EventBus {
  #handlers = new Map();

  /** Subscribe; returns a function that unsubscribes. */
  on(type, fn) {
    if (!this.#handlers.has(type)) this.#handlers.set(type, new Set());
    this.#handlers.get(type).add(fn);
    return () => this.off(type, fn);
  }

  once(type, fn) {
    const off = this.on(type, payload => { off(); fn(payload); });
    return off;
  }

  off(type, fn) { this.#handlers.get(type)?.delete(fn); }

  emit(type, payload) {
    for (const fn of [...(this.#handlers.get(type) ?? [])]) fn(payload);
    for (const fn of [...(this.#handlers.get('*') ?? [])]) fn({ type, payload });
  }
}
