// Facade over the Web Audio API: one lazily created context, a music bus and an effects bus.
// Games describe sounds with tone()/noise(); they never touch AudioContext directly.
// The context only starts after a user gesture (browser rule), so call unlock() from a click.
export const midiToHz = n => 440 * Math.pow(2, (n - 69) / 12);

export class AudioEngine {
  constructor({ music = 0.5, sfx = 0.8, musicScale = 0.5 } = {}) {
    this.vol = { music, sfx };
    this.musicScale = musicScale;
    this.ctx = null;
  }

  get ready() { return !!this.ctx; }
  get now() { this.unlock(); return this.ctx.currentTime; }

  unlock() {
    if (!this.ctx) {
      const AC = globalThis.AudioContext || globalThis.webkitAudioContext;
      if (!AC) return null;
      const ac = (this.ctx = new AC());
      this.master = ac.createGain(); this.master.connect(ac.destination);
      this.musicBus = ac.createGain(); this.sfxBus = ac.createGain();
      this.musicBus.connect(this.master); this.sfxBus.connect(this.master);
      this.noiseBuf = ac.createBuffer(1, ac.sampleRate, ac.sampleRate);
      const d = this.noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      this.applyVolume();
    }
    if (this.ctx.state === 'suspended') this.ctx.resume();
    return this.ctx;
  }

  setVolume(kind, v) { this.vol[kind] = v; this.applyVolume(); }
  applyVolume() { if (!this.ctx) return; this.musicBus.gain.value = this.vol.music * this.musicScale; this.sfxBus.gain.value = this.vol.sfx; }

  bus(name) { return name === 'music' ? this.musicBus : this.sfxBus; }

  /** An enveloped oscillator. f2 = glide target; lp = low-pass cutoff. */
  tone(f, t0, d, type = 'square', v = 0.1, bus = 'sfx', f2, lp) {
    const ac = this.ctx; if (!ac) return;
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t0); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t0 + d);
    g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(v, t0 + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t0 + d);
    let n = o; if (lp) { const fl = ac.createBiquadFilter(); fl.type = 'lowpass'; fl.frequency.value = lp; o.connect(fl); n = fl; }
    n.connect(g).connect(this.bus(bus)); o.start(t0); o.stop(t0 + d + 0.02);
  }

  /** Filtered white noise burst (drums, hits, explosions). */
  noise(t0, d, v, bus = 'sfx', freq = 1000, type = 'highpass') {
    const ac = this.ctx; if (!ac) return;
    const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
    s.buffer = this.noiseBuf; f.type = type; f.frequency.value = freq;
    g.gain.setValueAtTime(v, t0); g.gain.exponentialRampToValueAtTime(0.0001, t0 + d);
    s.connect(f).connect(g).connect(this.bus(bus)); s.start(t0); s.stop(t0 + d + 0.02);
  }

  /** Short effect tone starting `when` seconds from now. */
  beep(f, d = 0.08, type = 'square', v = 0.06, f2, when = 0) { try { this.tone(f, this.now + when, d, type, v * 1.6, 'sfx', f2); } catch { /* audio unavailable */ } }

  /** A little arpeggio of effect tones. */
  tune(notes, gap = 0.11, type = 'triangle') { notes.forEach((f, i) => this.beep(f, 0.16, type, 0.07, null, i * gap)); }

  /** Builds a named sound bank: each recipe gets (engine, t0) and errors are swallowed. */
  bank(recipes) {
    const out = {};
    for (const [name, fn] of Object.entries(recipes)) out[name] = (...a) => { try { if (this.unlock()) fn(this, this.ctx.currentTime, ...a); } catch { /* ignore */ } };
    return out;
  }
}
