// Sounds of the lab: soft and curious, nothing loud (it is an exploration game, not a race).
import { midiToHz } from '../../shared/audio/audio-engine.js';

export function createSfx(audio) {
  const bank = audio.bank({
    focus: (a, t) => a.tone(900, t, 0.06, 'sine', 0.04),
    door: (a, t) => { a.tone(300, t, 0.4, 'triangle', 0.12, 'sfx', 600); a.noise(t, 0.3, 0.1, 'sfx', 800, 'lowpass'); },
    layer: (a, t) => { a.tone(500, t, 0.12, 'sine', 0.08, 'sfx', 800); a.tone(800, t + 0.08, 0.12, 'sine', 0.06); }
  });
  return {
    ...bank,
    discover: () => audio.tune([784, 988, 1175, 1568], 0.07, 'sine'),
    again: () => audio.tune([660, 880], 0.08, 'sine'),
    medal: () => audio.tune([523, 659, 784, 1047, 784, 1047, 1319, 1568], 0.1, 'triangle'),
    button: () => audio.tune([660, 880], 0.07)
  };
}

// A gentle music-box loop in a major pentatonic; each place has its own key.
const ROOT = { hub: 60, body: 62, animals: 65, space: 57, biomes: 64, chemistry: 67, physics: 59 };
const PENTA = [0, 2, 4, 7, 9, 12, 14, 16];
const TUNE = [0, 2, 4, 2, 5, 4, 2, 0, 1, 3, 5, 7, 6, 4, 3, 1];

export function createSong(where) {
  return {
    stepSeconds: () => 60 / 84 / 2,
    play(a, step, t0, st) {
      const root = ROOT[where()] ?? 60, i = step % 32;
      if (i % 2 === 0) a.tone(midiToHz(root + 12 + PENTA[TUNE[(i / 2) % 16]]), t0, st * 3, 'sine', 0.05, 'music');
      if (i % 8 === 0) for (const iv of [0, 7, 16]) a.tone(midiToHz(root - 12 + iv), t0, st * 7.5, 'triangle', 0.035, 'music');
      if (i % 16 === 12) a.tone(midiToHz(root + 24 + PENTA[(step >> 4) % 5]), t0, st * 2, 'sine', 0.02, 'music');
    }
  };
}
