// GameApp = composition root + controller for one game page.
// It builds every service (dependency injection by hand, no framework), connects the shell's
// intents to the game, and owns the cross-cutting flows every game shares:
// start (camera or mouse), pause/resume, language switch, settings that need a restart.
//
// A game is a class with this contract (Template Method: the app calls the hooks in order):
//   constructor(ctx)            ctx = services, see `context` below
//   ready()                     show the "GO!" screen (first time and after a restart)
//   update(dt, time)            advance the simulation (not called while paused)
//   render(cx, time)            draw a frame (called while paused too)
//   pointerDown(x, y)           tap / click on the stage, in CSS pixels
//   onResume({ restart })       after the pause panel closes
//   song                        object for the Sequencer (optional)
//   previewSfx()                sound played when the effects volume slider moves (optional)
//   onTrack(result)             each camera frame: { found, pointers, extra } (optional; extra.face...)
// A manifest may ask for extra models with extraModels: settings => ['face'].
import { EventBus } from '../core/events.js';
import { GameLoop } from '../core/loop.js';
import { I18n, resolveLang } from '../core/i18n.js';
import { createRng } from '../core/random.js';
import { Settings } from '../core/settings.js';
import { Storage, sharedStorage } from '../core/storage.js';
import { AudioEngine } from '../audio/audio-engine.js';
import { Narrator } from '../audio/narrator.js';
import { Sequencer } from '../audio/sequencer.js';
import { Camera, cameraErrorMessage } from '../input/camera.js';
import { PointerSet } from '../input/pointers.js';
import { CameraTracker } from '../input/tracker.js';
import { Vision } from '../input/vision.js';
import { CamPreview } from '../render/cam-preview.js';
import { Particles } from '../render/particles.js';
import { Surface } from '../render/surface.js';
import { Shell } from './shell.js';
import { mergeStrings } from './strings.js';
import { loadPlayer, pronounce } from '../avatar/index.js';
import { goFullscreen, rotateHint } from './mobile.js';

/** Settings every game has. Games add theirs in manifest.settings. */
export const BASE_SETTINGS = {
  mode: { def: 'body' }, player: { def: '', shared: true }, facing: { def: 'user' }, sens: { def: 1 }, inv: { def: false }, prev: { def: true }, speak: { def: true },
  music: { def: 0.5, shared: true }, musicOff: { def: false, shared: true }, sfx: { def: 0.8, shared: true }, rate: { def: 1, shared: true }
};

export class GameApp {
  constructor(manifest, GameClass, { root = document.body, backend } = {}) {
    this.manifest = manifest;
    const own = new Storage(manifest.id + '.', backend), shared = sharedStorage(backend);
    this.settings = new Settings({ ...BASE_SETTINGS, ...(manifest.settings || {}) }, { own, shared });
    this.i18n = new I18n(mergeStrings(manifest.strings), resolveLang(location.search, shared), () => this.settings.get('player'));
    this.bus = new EventBus();
    this.rng = createRng();
    this.audio = new AudioEngine({ music: this.musicVolume(), sfx: this.settings.get('sfx'), musicScale: manifest.musicScale ?? 0.5 });
    this.narrator = new Narrator({ shared, i18n: this.i18n, enabled: () => this.settings.get('speak'), fix: s => pronounce(s, loadPlayer(backend)) });
    this.camera = new Camera();
    this.vision = new Vision();
    this.pointers = new PointerSet();
    this.particles = new Particles(this.rng);
    this.ctrl = null;           // null (menu) | 'cam' | 'mouse'
    this.paused = false;
    this.restartPending = false;

    this.shell = new Shell({ root, manifest, i18n: this.i18n, settings: this.settings, narrator: this.narrator });
    this.preview = new CamPreview(this.shell.ref.cam, { bones: manifest.previewBones });
    this.tracker = new CameraTracker({
      camera: this.camera, vision: this.vision,
      getMode: () => this.settings.get('mode'),
      getOptions: () => ({ sens: this.settings.get('sens'), inv: this.settings.get('inv'), ...(manifest.pointerOptions || {}) }),
      getExtras: () => manifest.extraModels?.(this.settings) || [],
      onLost: mode => this.bus.emit('camera:lost', mode)
    });
    this.surface = new Surface(this.shell.ref.stage, s => this.game?.resize?.(s));

    const t = (k, ...a) => this.i18n.t(k, ...a);
    this.context = {
      app: this, bus: this.bus, t, i18n: this.i18n, settings: this.settings, store: own, shared,
      rng: this.rng, audio: this.audio, narrator: this.narrator, say: (s, r) => this.narrator.say(s, r),
      pointers: this.pointers, particles: this.particles, surface: this.surface, shell: this.shell,
      flash: (s, ms) => this.shell.flash(s, ms), hud: (id, s) => this.shell.hud(id, s),
      isPaused: () => this.paused, controller: () => this.ctrl,
      player: () => loadPlayer(backend)          // { name, say, avatar }: draw it with shared/avatar drawAvatar()
    };
    this.game = new GameClass(this.context);
    this.game.resize?.(this.surface);
    this.music = new Sequencer(this.audio, this.game.song || { stepSeconds: () => 1, play() {} }, { isMuted: () => this.paused });

    this.#wire();
    this.loop = new GameLoop({
      beforeUpdate: () => this.#track(),
      update: (dt, time) => { this.pointers.update(dt); this.particles.update(dt); this.game.update(dt, time); },
      render: time => this.game.render(this.surface.begin(), time)
    });
    // wide games ask a phone standing up to lie down, and wait paused meanwhile
    if (manifest.landscape) this.rotate = rotateHint({ lang: () => this.i18n.lang, playing: () => !!this.ctrl, onShow: () => this.pause() });
    this.game.idle?.();
    this.loop.start();
  }

  /** The music slider's volume, or 0 while the 🎵 button has the music off. */
  musicVolume() { return this.settings.get('musicOff') ? 0 : this.settings.get('music'); }

  #wire() {
    const { shell, settings, i18n } = this;
    shell.on('lang', lang => {
      i18n.setLang(lang); this.context.shared.set('lang', lang); shell.applyLang(); this.game.onLangChange?.();
      this.#needsRestart();
    });
    shell.on('mode', mode => { settings.set('mode', mode); shell.setMode(mode); if (this.camera.video && this.ctrl === 'cam') this.tracker.load(); });
    shell.on('play', ctrl => {
      goFullscreen({ landscape: !!this.manifest.landscape }); // phones: no address bar (needs this tap)
      return ctrl === 'cam' ? this.#startCamera() : this.#begin('mouse');
    });
    shell.on('togglePause', () => { if (this.ctrl) this.paused ? this.resume() : this.pause(); });
    shell.on('openSettings', () => this.pause('settings'));
    shell.on('resume', () => this.resume());
    shell.on('backdrop', () => { if (this.paused) this.resume(); });
    shell.on('hidden', () => { if (this.ctrl && !this.paused) this.pause(); });
    shell.on('testVoice', () => { this.audio.unlock(); this.narrator.say(i18n.t('testPhrase')); });
    shell.on('voice', name => { this.narrator.choose(name); this.narrator.say(i18n.t('testPhrase')); });

    settings.onChange('player', () => shell.applyLang());
    settings.onChange('music', v => { if (v > 0) settings.set('musicOff', false); this.audio.setVolume('music', this.musicVolume()); });
    settings.onChange('musicOff', () => this.audio.setVolume('music', this.musicVolume()));
    settings.onChange('speak', on => { if (!on) this.narrator.stop(); });
    settings.onChange('sfx', v => { this.audio.setVolume('sfx', v); this.game.previewSfx?.(); });
    settings.onChange('prev', v => this.preview.show(v && !!this.camera.video));
    settings.onChange('facing', () => { if (this.camera.video) this.camera.start({ facing: settings.get('facing') }); });
    for (const [key, spec] of Object.entries(this.manifest.settings || {})) if (spec.restart) settings.onChange(key, () => this.#needsRestart());

    this.bus.on('camera:lost', mode => this.game.onCameraLost?.(mode));
    this.shell.ref.stage.addEventListener('pointerdown', e => { if (this.ctrl && !this.paused) this.game.pointerDown?.(e.clientX, e.clientY); });
  }

  #needsRestart() {
    if (!this.ctrl) return;
    if (this.paused) { this.restartPending = true; this.shell.setRestartNote(true); } else this.game.ready();
  }

  async #startCamera() {
    const t = this.context.t;
    this.game.previewSfx?.('button'); this.narrator.prime();
    try {
      this.shell.status(t('asking'));
      await this.camera.start({ facing: this.settings.get('facing') });
      this.shell.status(t('loading'));
      await this.tracker.load();
      this.shell.status('');
      try { await navigator.wakeLock?.request('screen'); } catch { /* not supported */ }
      this.preview.show(this.settings.get('prev'));
      this.#begin('cam');
    } catch (e) {
      this.shell.status(cameraErrorMessage(e, t));
    }
  }

  #begin(ctrl) {
    if (ctrl === 'mouse') { this.game.previewSfx?.('button'); this.narrator.prime(); }
    this.audio.unlock(); this.music.start();
    const switching = this.ctrl !== ctrl;
    this.ctrl = ctrl;
    this.shell.showControls(true);
    if (this.paused && !switching) this.resume();
    else { this.paused = false; this.loop.paused = false; this.shell.show('none'); this.game.ready(); }
    this.rotate?.check();
  }

  pause(view = 'pause') {
    if (!this.ctrl) return;
    if (!this.paused) { this.paused = true; this.loop.paused = true; this.narrator.stop(); }
    this.shell.show(view === 'settings' ? 'settings' : 'pause');
  }

  resume() {
    if (!this.paused) return;
    this.paused = false; this.loop.paused = false; this.loop.resetClock();
    this.shell.show('none');
    const restart = this.restartPending; this.restartPending = false; this.shell.setRestartNote(false);
    this.game.onResume?.({ restart });
    if (restart) this.game.ready();
  }

  #track() {
    if (this.ctrl !== 'cam' || this.paused) return;
    const res = this.tracker.poll();
    if (!res) return;
    this.preview.draw(this.camera.video, res.preview);
    const { w, h } = this.surface;
    for (const p of res.pointers) this.pointers.see(p.id, p.x * w, p.y * h);
    this.game.onTrack?.(res);
  }
}
