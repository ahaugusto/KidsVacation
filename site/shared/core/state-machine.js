// State pattern, small: named states with enter/update/exit hooks and an optional timer.
// A state with `duration` calls its `done` hook when the time runs out.
//   const fsm = new StateMachine({ intro: { duration: 1.6, done: () => fsm.go('play') }, play: { update(dt) {...} } }, 'menu')
export class StateMachine {
  constructor(states, initial, onChange) {
    this.states = states;
    this.name = initial;
    this.timer = 0;
    this.elapsed = 0;
    this.onChange = onChange;
  }

  get current() { return this.states[this.name] ?? {}; }
  is(...names) { return names.includes(this.name); }

  go(name, data) {
    if (!(name in this.states)) throw new Error(`Unknown state "${name}"`);
    const prev = this.name;
    this.current.exit?.(name);
    this.name = name;
    this.elapsed = 0;
    this.timer = data?.duration ?? this.states[name].duration ?? 0;
    this.current.enter?.(prev, data);
    this.onChange?.(name, prev);
  }

  update(dt) {
    this.elapsed += dt;
    this.current.update?.(dt);
    if (this.timer > 0) {
      this.timer -= dt;
      if (this.timer <= 0) { this.timer = 0; this.current.done?.(); }
    }
  }
}
