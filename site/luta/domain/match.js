// The rules of one fight, with no drawing, sound or DOM: the domain model.
// It is a state machine; every meaningful moment is announced on the event bus and the
// presentation reacts (robot animation, sounds, speech). Fully unit-tested (tests/luta-match.test.js).
//
//   menu ─ready()→ ready ─newGame()→ intro ─1.6s→ play ─answer ok→ resolve ─1.5s→ play …
//                                             │      └ answer wrong / time out → counter
//                                             │            ├ 45%: windup ─3.2s→ play (defend)
//                                             │            └ attack → resolve ─2.4s→ play | over
//                                             └ last part broken → boom ─0.9s→ destroyed ─2.2s→ intro (next robot)
import { StateMachine } from '../../shared/core/state-machine.js';
import { makeChoices, makeProblem, problemKey } from './problems.js';

export const PARTS = ['antenna', 'padL', 'padR', 'helmet', 'jaw', 'plate'];
export const MAX_LIVES = 3;
export const DEFEND_CHANCE = 0.45;
export const TIMES = {                  // seconds; index = time setting (0 plenty, 1 normal, 2 none)
  answer: [[18, 16, 22], [13, 11, 15]], // [setting][level]
  defend: [14, 10, 16],
  intro: 1.6, hit: 1.5, block: 1.8, hurt: 2.4, windup: 3.2, boom: 0.9, destroyed: 2.2, again: 1.5
};

export class Match {
  /**
   * @param {{ bus, rng, config: () => ({ level: number, time: number }), best?: number }} deps
   * level 3 = adventure (gets harder every 2 robots).
   */
  constructor({ bus, rng, config, best = 0 }) {
    Object.assign(this, { bus, rng, config, best });
    this.lives = MAX_LIVES; this.score = 0; this.bots = 0;
    this.robot = null; this.q = null; this.choices = []; this.defend = false;
    this.qt = 0; this.qtotal = 0; this.lastKey = '';
    const T = TIMES;
    this.fsm = new StateMachine({
      menu: {}, ready: {},
      intro: { duration: T.intro, done: () => this.#nextQuestion() },
      play: { update: dt => this.#clock(dt) },
      resolve: { done: () => (this.lives <= 0 ? this.#gameOver() : this.#nextQuestion()) },
      windup: { duration: T.windup, done: () => { this.defend = true; this.#nextQuestion(); } },
      boom: { duration: T.boom, done: () => this.#destroyed() },
      destroyed: { duration: T.destroyed, done: () => this.#nextRobot() },
      over: { duration: T.again, done: () => this.#emit('again') }
    }, 'menu');
  }

  get state() { return this.fsm.name; }
  get timer() { return this.fsm.timer; }
  /** 0..1 how close the robot is to attacking (0 when there is no timer). */
  get danger() { return this.state === 'play' && this.qtotal ? Math.min(1, this.qt / this.qtotal) : 0; }
  get level() { const { level } = this.config(); return level === 3 ? Math.min(2, Math.floor(this.bots / 2)) : level; }

  #emit(type, payload = {}) { this.bus.emit(type, { ...payload, match: this }); }

  // ---------- commands ----------
  ready() { this.defend = false; this.q = null; this.choices = []; this.fsm.go('ready'); this.#emit('ready'); }

  newGame() {
    Object.assign(this, { lives: MAX_LIVES, score: 0, bots: 0, defend: false });
    this.#emit('score');
    this.#nextRobot();
  }

  /** The player hit the gauntlet showing `value`. Ignored outside 'play'. */
  answer(value) {
    if (this.state !== 'play') return null;
    const p = this.q, r = this.robot;
    if (value === p.ans && this.defend) {
      this.defend = false; this.score++;
      this.fsm.go('resolve', { duration: TIMES.block });
      this.#emit('block', { value });
      return 'block';
    }
    if (value === p.ans) {
      this.score++;
      const part = PARTS.find(id => !r.broken.includes(id));
      if (part) r.broken.push(part);
      const destroyed = r.broken.length >= PARTS.length;
      this.fsm.go(destroyed ? 'boom' : 'resolve', destroyed ? undefined : { duration: TIMES.hit });
      this.#emit('hit', { value, part, destroyed });
      return 'hit';
    }
    this.#emit('wrong', { value });
    this.#counter('wrong');
    return 'wrong';
  }

  update(dt) { this.fsm.update(dt); }

  // ---------- rules ----------
  #nextRobot() {
    this.robot = { n: this.bots, broken: [] };
    this.q = null; this.choices = [];
    this.fsm.go('intro');
    this.#emit('robot', { robot: this.robot });
  }

  #nextQuestion() {
    const lv = this.defend ? Math.max(0, this.level - 1) : this.level, { time } = this.config();
    let p;
    for (let k = 0; k < 20; k++) { p = makeProblem(lv, this.rng); if (problemKey(p) !== this.lastKey) break; }
    this.lastKey = problemKey(p); this.q = p; this.qt = 0;
    this.qtotal = this.defend ? TIMES.defend[time] : time === 2 ? 0 : TIMES.answer[time][lv];
    this.choices = makeChoices(p, lv + 2, this.rng);
    this.fsm.go('play');
    this.#emit('question', { problem: p, choices: this.choices, defend: this.defend, level: lv });
  }

  #clock(dt) {
    if (!this.qtotal) return;
    const before = this.qtotal - this.qt; this.qt += dt;
    const left = this.qtotal - this.qt;
    if (left < 4 && Math.ceil(before) !== Math.ceil(left)) this.#emit('tick', { left });
    if (this.qt >= this.qtotal) this.#counter('time');
  }

  /** Wrong answer or time out: the robot hits back; sometimes it winds up and the kid can block. */
  #counter(why) {
    if (this.defend) { this.defend = false; this.#attack(why); return; }
    if (this.rng.chance(DEFEND_CHANCE)) { this.fsm.go('windup'); this.#emit('windup', { why, problem: this.q }); return; }
    this.#attack(why);
  }

  #attack(why) {
    this.lives--;
    this.fsm.go('resolve', { duration: TIMES.hurt });
    this.#emit('attack', { why, problem: this.q });
    this.#emit('score');
  }

  #destroyed() {
    this.bots++; this.lives = Math.min(MAX_LIVES, this.lives + 1);
    this.fsm.go('destroyed');
    this.#emit('destroyed', { robot: this.robot });
    this.#emit('score');
  }

  #gameOver() {
    this.best = Math.max(this.best, this.score);
    this.choices = [];
    this.fsm.go('over');
    this.#emit('over', { score: this.score, bots: this.bots, best: this.best });
  }
}
