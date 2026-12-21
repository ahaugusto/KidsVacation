// LutaGame: connects the rules (domain/Match) to what the child sees and hears.
// The Match emits events; the reactions below turn each one into animation, sound and speech
// (Observer). Input arrives as pointers (camera/mouse) and becomes Match commands.
import { drawAvatar, skinColor } from '../shared/avatar/index.js';
import { clamp } from '../shared/core/math.js';
import { flashScreen } from '../shared/render/draw.js';
import { Match } from './domain/match.js';
import { opWord, problemText } from './domain/problems.js';
import { paintArena, drawTimer } from './presentation/arena.js';
import { Gauntlets } from './presentation/gauntlets.js';
import { detectPunches, drawGloves } from './presentation/gloves.js';
import { computeLayout } from './presentation/layout.js';
import { Debris, PART, RobotView } from './presentation/robot-view.js';
import { createSfx, createSong } from './presentation/sounds.js';

const CAN_PUNCH = ['play', 'ready', 'over'];

export class LutaGame {
  constructor(ctx) {
    this.ctx = ctx;
    const { bus, rng, settings, store, audio } = ctx;
    this.match = new Match({ bus, rng, best: store.get('best', 0), config: () => ({ level: settings.get('level'), time: settings.get('time') }) });
    this.sfx = createSfx(audio, rng);
    this.song = createSong(this.match);
    this.gauntlets = new Gauntlets();
    this.debris = new Debris(rng);
    this.fx = { shake: 0, red: 0, white: 0 };
    this.robot = null;
    this.L = computeLayout(innerWidth, innerHeight);
    this.hero = { pose: 'stand', until: 0, clock: 0 };   // the child's own character, in the corner
    this.#react(bus);
  }

  // ---------- helpers ----------
  t(...a) { return this.ctx.t(...a); }
  spoken(p) { return `${p.a} ${this.t(opWord(p))} ${p.b}`; }
  robotName(n) { return this.t('names')[n % 8]; }
  pow(x, y, text, c) { this.ctx.particles.text(x, y, text, c); this.ctx.particles.emit(18, x, y, { c, sp: 420, life: 0.5 }); }
  hud() {
    const m = this.match, lives = Math.max(0, m.lives);
    this.ctx.hud('score', '⭐ ' + m.score); this.ctx.hud('bots', '🤖 ' + m.bots); this.ctx.hud('lives', '♥'.repeat(lives) + '♡'.repeat(3 - lives));
  }
  cheer(pose, s = 1.4) { this.hero.pose = pose; this.hero.until = this.hero.clock + s; }
  goButtons(label) { this.gauntlets.set(this.L, [{ label, btn: true }, { label, btn: true }]); this.sfx.servo(); }

  // ---------- reactions to the rules ----------
  #react(bus) {
    const { say, flash, rng } = this.ctx, L = () => this.L;
    bus.on('ready', () => {
      if (this.robot) this.robot.windup = 0; else this.robot = new RobotView(0, this.robotName(0), { dropped: true });
      this.robot.drop = 0;
      this.goButtons(this.t('go'));
      flash(this.ctx.controller() === 'mouse' ? this.t('tapGo') : this.t('punchGo'), 99e6);
    });
    bus.on('score', () => this.hud());
    bus.on('robot', ({ robot }) => {
      this.robot = new RobotView(robot.n, this.robotName(robot.n));
      this.robot.broken = robot.broken;
      this.gauntlets.clear();
      const s = this.t('robot', this.robot.name); say(s); flash(s, 1500);
    });
    bus.on('question', ({ problem, choices, defend }) => {
      this.gauntlets.set(L(), choices.map(v => ({ label: String(v), val: v, ok: v === problem.ans }))); this.sfx.servo();
      if (defend) flash(this.t('defendGo'), 2000);
      say((defend ? this.t('defendAsk') : '') + this.t('ask', this.spoken(problem)));
    });
    bus.on('block', ({ value }) => {
      const g = this.gauntlets.byValue(value), r = this.robot;
      g.hit = 1; g.to = 0; this.sfx.clang(); this.sfx.punch(); r.windup = 0; r.dizzy = 1.5; this.fx.shake = 0.4; this.hud();
      this.pow(g.tx, g.ty, this.t('blockPow'), '#5af0a0'); this.gauntlets.retract(g);
      say(this.t('blockSay')); this.cheer('cheer');
    });
    bus.on('hit', ({ value, part, destroyed, match }) => {
      const g = this.gauntlets.byValue(value), r = this.robot, dir = g.tx < L().RX ? 1 : -1;
      g.hit = 1; g.to = 0; r.lastDir = g.tx < L().RX ? 1 : g.tx > L().RX ? -1 : 0; this.sfx.punch(); r.recoil = 1; this.fx.shake = 0.5;
      this.pow(g.tx, g.ty, 'POW!', '#ffd23f');
      if (part) { this.debris.breakOff(L(), r, part, dir, this.ctx.particles); setTimeout(this.sfx.crack, 90); }
      this.gauntlets.retract(g);
      if (!destroyed) say(rng.pick(this.t('praise')) + ' ' + match.q.ans);
      this.cheer('cheer');
      this.hud();
    });
    bus.on('wrong', ({ value }) => { const g = this.gauntlets.byValue(value); g.shake = 0.6; this.sfx.clang(); this.pow(g.tx, g.ty, 'CLANG', '#c4d2e6'); });
    const missText = (why, p) => this.t(why === 'time' ? 'attack' : 'wrong', this.spoken(p), p.ans);
    bus.on('windup', ({ why, problem }) => {
      this.gauntlets.showAnswer(); this.robot.windup = 1; this.sfx.charge();
      flash(this.t('defend'), 2600); say(missText(why, problem) + '. ' + this.t('defendSay'), 0.95);
    });
    bus.on('attack', ({ why, problem }) => {
      const r = this.robot; r.windup = 0; r.punch = 1; this.sfx.zap();
      setTimeout(() => { this.fx.shake = 1.2; this.fx.red = 0.5; this.cheer('hurt', 1.2); }, 300);
      r.laugh = 1.6; setTimeout(this.sfx.laugh, 250);
      this.gauntlets.showAnswer();
      say(missText(why, problem), 0.95);
    });
    bus.on('tick', () => this.sfx.tick());
    bus.on('destroyed', () => {
      const r = this.robot; r.exploded = true;
      this.debris.explode(L(), r, this.ctx.particles); this.fx.shake = 1.4; this.fx.white = 0.6; this.sfx.boom();
      this.gauntlets.clear(); setTimeout(this.sfx.win, 500);
      const s = this.t('broke', r.name); flash(s, 2000); setTimeout(() => say(s), 400); this.cheer('cheer', 2.5);
    });
    bus.on('over', ({ score, bots, best }) => {
      this.ctx.store.set('best', best); this.sfx.over(); this.gauntlets.clear(); this.cheer('sad', 4);
      const s = this.t('over', score, bots, best); flash(s, 99e6); say(s.split('\n')[0]);
    });
    bus.on('again', () => this.goButtons(this.t('again')));
  }

  // ---------- GameApp hooks ----------
  idle() { this.robot = new RobotView(0, this.robotName(0), { dropped: true }); this.hud(); }
  resize(surface) { this.L = computeLayout(surface.w, surface.h); this.bg = null; this.gauntlets.relayout(this.L); }
  ready() { this.me = null; this.ctx.flash('', 1); this.match.ready(); }
  previewSfx(kind) { (kind === 'button' ? this.sfx.button : this.sfx.punch)(); }
  onCameraLost(mode) {
    if (mode === 'hands') { if (this.match.state === 'ready') this.ctx.flash(this.t('showHands'), 1600); }
    else this.ctx.flash(this.t('cantSee'), 1600);
  }
  onResume({ restart }) {
    if (restart) { this.robot = null; this.debris.clear(); }
    else if (this.match.state === 'play' && this.match.q) this.ctx.say(this.t('ask', this.spoken(this.match.q)));
    for (const h of this.ctx.pointers.list()) h.armed = false;
  }

  /** Mouse / finger: a tap is an instant punch where it lands. */
  pointerDown(x, y) {
    const p = this.ctx.pointers.see('m', x, y, { instant: true });
    Object.assign(p, { sx: x, sy: y, pow: 1 });
    setTimeout(() => { const m = this.ctx.pointers.get('m'); if (m) m.gone = true; }, 300);
    if (!CAN_PUNCH.includes(this.match.state)) return;
    const g = this.gauntlets.at(this.L, x, y, 1.2); if (g) this.#punch(g, null);
  }

  #punch(g, h) {
    if (h) { h.pow = 1; h.armed = false; }
    if (g.btn) { this.sfx.punch(); this.pow(g.x, g.y, 'POW!', '#ffd23f'); g.to = 0; this.match.newGame(); return; }
    this.match.answer(g.val);
  }

  update(dt) {
    const m = this.match, L = this.L, r = this.robot;
    this.hero.clock += dt;
    detectPunches(this.ctx.pointers, this.gauntlets, L, dt, () => CAN_PUNCH.includes(m.state), (g, h) => this.#punch(g, h));
    m.update(dt);
    if (r) {
      r.update(dt);
      if (r.drop === 0 && !r.landed && m.state === 'intro') { r.landed = true; this.sfx.land(); this.fx.shake = 0.8; }
    }
    if ((m.state === 'resolve' || m.state === 'windup') && m.timer < 0.5) this.gauntlets.retract();
    this.gauntlets.update(dt, L, r, performance.now());
    this.debris.update(dt, L);
    this.fx.shake = Math.max(0, this.fx.shake - dt * 2.2); this.fx.red = Math.max(0, this.fx.red - dt); this.fx.white = Math.max(0, this.fx.white - dt);
    // sparks from the broken places
    if (r && !r.exploded && r.broken.length && Math.random() < dt * r.broken.length * 1.6) {
      const rng = this.ctx.rng, p = PART[rng.pick(r.broken)];
      this.ctx.particles.emit(3, L.RX + p.x * L.U, r.y(L) + p.y * L.U, { c: rng.pick(['#ffd23f', '#fff', '#7af']), sp: 160, life: 0.4 });
    }
  }

  render(cx, time) {
    const m = this.match, L = this.L, r = this.robot, rng = this.ctx.rng;
    if (this.fx.shake) cx.translate(rng.rnd(-1, 1) * 16 * this.fx.shake, rng.rnd(-1, 1) * 16 * this.fx.shake);
    this.bg ||= this.ctx.surface.layer((b, W, H) => paintArena(b, W, H, L, rng));
    cx.drawImage(this.bg, 0, 0, L.W, L.H);
    if (r) {
      const showQ = m.q && ['play', 'resolve', 'windup'].includes(m.state);
      const screen = showQ ? problemText(m.q) : ['ready', 'over'].includes(m.state) ? '?' : '';
      const answer = (m.state === 'resolve' || m.state === 'windup') && m.q ? '= ' + m.q.ans : '= ?';
      r.draw(cx, L, time, { screen, answer, danger: m.danger, armsDown: !this.gauntlets.list.length });
      if (!r.exploded && (m.state === 'windup' || m.defend) && r.punch <= 0) r.drawCharge(cx, L, time, m.state === 'windup' ? 1 - m.timer / 3.2 : 1);
    }
    this.gauntlets.draw(cx, L, r, time);
    this.debris.draw(cx, L);
    this.ctx.particles.draw(cx, L.R);
    const me = (this.me ||= this.ctx.player()), h = this.hero, pose = h.clock < h.until ? h.pose : 'stand';
    drawAvatar(cx, me.avatar, { x: L.W * 0.07 + L.H * 0.05, y: L.GY, size: L.H * 0.26, pose, t: h.clock, dir: 1 });
    drawGloves(cx, L, this.ctx.pointers, skinColor(me.avatar));
    r?.drawPunch(cx, L);
    if (m.state === 'play' && m.qtotal) drawTimer(cx, L, clamp(m.qt / m.qtotal, 0, 1));
    if (this.fx.red) flashScreen(cx, L.W, L.H, `rgba(255,40,40,${this.fx.red * 0.6})`);
    if (this.fx.white) flashScreen(cx, L.W, L.H, `rgba(255,255,230,${this.fx.white})`);
  }
}
