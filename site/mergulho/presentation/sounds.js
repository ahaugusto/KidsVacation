// Sound design of the dive: an effects bank and a calm underwater soundtrack that gets
// tense when a shark is hungry nearby. All synthesised (constitution §5).
import { midiToHz } from '../../shared/audio/audio-engine.js';

export function createSfx(audio, rng) {
  const bank = audio.bank({
    splash: (a, t) => { a.noise(t, 0.5, 0.6, 'sfx', 1800, 'lowpass'); a.tone(400, t, 0.3, 'sine', 0.2, 'sfx', 90); },
    bubble: (a, t) => a.tone(rng.rnd(500, 900), t, 0.09, 'sine', 0.12, 'sfx', rng.rnd(1200, 1800)),
    pop: (a, t) => { a.tone(600, t, 0.12, 'sine', 0.3, 'sfx', 1400); a.tone(1200, t + 0.06, 0.1, 'triangle', 0.1); },
    bonk: (a, t) => { a.tone(180, t, 0.18, 'square', 0.12, 'sfx', 90, 900); a.noise(t, 0.06, 0.2, 'sfx', 600, 'lowpass'); },
    chomp: (a, t) => { a.noise(t, 0.12, 0.8, 'sfx', 700, 'lowpass'); a.tone(90, t, 0.25, 'sine', 0.7, 'sfx', 40); a.noise(t + 0.15, 0.1, 0.6, 'sfx', 900, 'lowpass'); },
    gulp: (a, t) => { a.tone(300, t, 0.35, 'sine', 0.5, 'sfx', 70); a.tone(220, t + 0.25, 0.3, 'sine', 0.4, 'sfx', 60); },
    burp: (a, t) => { a.tone(110, t, 0.55, 'sawtooth', 0.18, 'sfx', 70, 500); a.noise(t, 0.5, 0.15, 'sfx', 400, 'lowpass'); },
    rise: (a, t) => a.tone(300, t, 0.6, 'sine', 0.12, 'sfx', 900),
    warn: (a, t) => a.tone(880, t, 0.08, 'square', 0.05)
  });
  return {
    ...bank,
    ding: i => audio.tune([660 + i * 40, 990 + i * 60], 0.08, 'triangle'),
    join: () => audio.tune([523, 659, 784], 0.07, 'triangle'),
    word: () => audio.tune([523, 659, 784, 1047, 784, 1047, 1319], 0.09),
    over: () => audio.tune([392, 349, 330, 262], 0.22, 'triangle'),
    button: () => audio.tune([660, 880], 0.07),
    bubbles: n => { for (let i = 0; i < n; i++) setTimeout(bank.bubble, i * 70); }
  };
}

// Calm 4-bar loop (C, Am, F, G) with a "bubbly" arpeggio. `tension()` 0..1 adds a pulsing
// low note (the shark theme) and speeds the tempo a little.
const ROOTS = [48, 45, 41, 43], ARP = [0, 7, 12, 16, 12, 7, 4, 7];
export function createSong(tension) {
  return {
    stepSeconds() { return 60 / (88 + tension() * 30) / 2; },
    play(a, step, t0, st) {
      const k = tension(), i = step % 32, bar = i >> 3, b8 = i % 8, root = ROOTS[bar], minor = bar === 1;
      if (b8 === 0) for (const iv of minor ? [0, 3, 7] : [0, 4, 7]) a.tone(midiToHz(root + 12 + iv), t0, st * 7.5, 'sine', 0.035, 'music');
      const n = ARP[b8] - (minor && ARP[b8] === 16 ? 1 : 0);
      a.tone(midiToHz(root + 24 + n), t0, st * 0.9, 'triangle', 0.05, 'music', null, 2600);
      if (b8 % 4 === 0) a.tone(midiToHz(root), t0, st * 3, 'sine', 0.12, 'music');
      if (k > 0.2 && b8 % 2 === 0) a.tone(midiToHz(36 + (b8 % 4 ? 1 : 0)), t0, st * 0.8, 'sawtooth', 0.05 + k * 0.1, 'music', null, 400);
    }
  };
}
