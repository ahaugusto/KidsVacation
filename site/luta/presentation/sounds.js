// Sound design of the robot fight: an effects bank and the soundtrack (both synthesised).
import { midiToHz } from '../../shared/audio/audio-engine.js';
import { clamp } from '../../shared/core/math.js';

export function createSfx(audio, rng) {
  const bank = audio.bank({
    punch: (a, t) => { a.noise(t, 0.13, 0.7, 'sfx', 900, 'lowpass'); a.tone(140, t, 0.2, 'sine', 0.6, 'sfx', 45); },
    clang: (a, t) => { for (const f of [880, 1234, 1717, 2390]) a.tone(f, t, 0.5, 'sine', 0.07); a.noise(t, 0.06, 0.3, 'sfx', 3000); },
    crack: (a, t) => { a.noise(t, 0.4, 0.55, 'sfx', 2200, 'lowpass'); a.tone(700, t, 0.45, 'sawtooth', 0.08, 'sfx', 70); for (let i = 0; i < 4; i++) a.tone(rng.rnd(1800, 3200), t + 0.08 + i * 0.07, 0.12, 'sine', 0.05); },
    boom: (a, t) => { a.noise(t, 1.2, 0.9, 'sfx', 700, 'lowpass'); a.tone(110, t, 1.1, 'sine', 0.7, 'sfx', 28); a.noise(t + 0.3, 0.8, 0.5, 'sfx', 400, 'lowpass'); for (let i = 0; i < 6; i++) a.tone(rng.rnd(1500, 3500), t + 0.2 + i * 0.1, 0.15, 'sine', 0.04); },
    charge: (a, t) => { a.tone(120, t, 1.6, 'sawtooth', 0.08, 'sfx', 900, 1200); for (let i = 0; i < 6; i++) a.tone(500 + i * 120, t + i * 0.2, 0.1, 'square', 0.03); },
    servo: (a, t) => a.tone(180, t, 0.22, 'sawtooth', 0.03, 'sfx', 420, 900),
    land: (a, t) => { a.noise(t, 0.25, 0.7, 'sfx', 300, 'lowpass'); a.tone(90, t, 0.3, 'sine', 0.6, 'sfx', 40); },
    zapRay: (a, t) => { a.tone(1400, t, 0.35, 'sawtooth', 0.1, 'sfx', 150); a.noise(t, 0.35, 0.2, 'sfx', 2500); }
  });
  return {
    ...bank,
    laugh: () => [430, 400, 370, 330].forEach((f, i) => { audio.beep(f, 0.1, 'square', 0.05, f * 0.8, i * 0.15); audio.beep(f * 1.5, 0.05, 'square', 0.02, null, i * 0.15); }),
    zap: () => { bank.zapRay(); setTimeout(bank.punch, 300); },
    win: () => audio.tune([523, 659, 784, 1047, 784, 1047, 1319], 0.09),
    over: () => audio.tune([392, 349, 330, 262], 0.22, 'triangle'),
    tick: () => audio.beep(1300, 0.04, 'square', 0.03),
    button: () => audio.tune([660, 880], 0.07)
  };
}

// A driving 4-bar fight loop (Am, F, C, G). Calm between rounds; faster as the robot's timer runs out.
const MEL = [69, 0, 72, 69, 76, 0, 74, 72, 65, 0, 69, 72, 77, 76, 74, 72, 67, 0, 72, 76, 79, 0, 76, 74, 71, 0, 74, 71, 67, 69, 71, 74];
const ROOTS = [45, 41, 48, 43];
const ACTIVE = ['play', 'resolve', 'boom', 'destroyed', 'intro', 'windup'];

export function createSong(match) {
  const mood = () => {
    const tension = match.state === 'play' && match.qtotal ? clamp((match.qt / match.qtotal - 0.55) * 2.2, 0, 1) : 0;
    return { tension, calm: !ACTIVE.includes(match.state) };
  };
  return {
    stepSeconds() { const { calm, tension } = mood(); return 60 / (calm ? 96 : 124 + tension * 30) / 2; },
    play(a, step, t0, st) {
      const { calm, tension } = mood(), i = step % 32, bar = i >> 3, b8 = i % 8, root = ROOTS[bar];
      a.tone(midiToHz(root - 12 + (b8 % 4 === 3 ? 12 : 0)), t0, st * 0.9, 'sawtooth', calm ? 0.1 : 0.16, 'music', null, 600);
      if (b8 === 0 || b8 === 4) for (const iv of bar === 0 ? [0, 3, 7] : [0, 4, 7]) a.tone(midiToHz(root + 12 + iv), t0, st * 3.6, 'triangle', 0.04, 'music');
      if (!calm || i % 2 === 0) { const n = MEL[i]; if (n) a.tone(midiToHz(n + (tension > 0.6 ? 12 : 0)), t0, st * 0.8, 'square', 0.045, 'music', null, 2400); }
      if (!calm) {
        if (b8 === 0 || b8 === 3 || b8 === 4) a.tone(160, t0, 0.14, 'sine', 0.5, 'music', 45);
        if (b8 === 2 || b8 === 6) a.noise(t0, 0.14, 0.22, 'music', 1500);
        a.noise(t0, 0.03, b8 % 2 ? 0.04 : 0.08, 'music', 7000);
      }
    }
  };
}
