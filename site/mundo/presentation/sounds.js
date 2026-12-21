// Sound effects and the travel song, made with the shared AudioEngine (no audio files).
import { midiToHz } from '../../shared/audio/audio-engine.js';

export function createSfx(audio) {
  const b = (...a) => audio.beep(...a);
  return {
    step: () => b(180 + Math.random() * 40, 0.03, 'triangle', 0.025),
    splash: () => { try { audio.noise(audio.now, 0.35, 0.12, 'sfx', 900, 'lowpass'); } catch { /* audio off */ } },
    arrive: () => audio.tune([660, 880], 0.08, 'sine'),
    enter: () => b(330, 0.5, 'sine', 0.08, 990),
    exit: () => b(880, 0.4, 'sine', 0.07, 330),
    pop: () => { b(520, 0.07, 'triangle', 0.08, 900); b(1040, 0.09, 'sine', 0.05, null, 0.06); },
    stamp: () => { try { audio.noise(audio.now, 0.18, 0.3, 'sfx', 300, 'lowpass'); } catch { /* audio off */ } audio.tune([523, 659, 784, 1047], 0.1, 'triangle'); },
    mission: () => audio.tune([392, 523, 659, 784], 0.12, 'square'),
    win: () => audio.tune([523, 659, 784, 1047, 784, 1047], 0.1, 'triangle'),
    button: () => b(660, 0.08, 'triangle', 0.08)
  };
}

// A light travelling tune: ukulele-like arpeggios over a soft bass, C - G - Am - F.
const CHORDS = [[60, 64, 67], [55, 59, 62], [57, 60, 64], [53, 57, 60]];
const MELODY = [72, null, 76, 74, 72, null, 67, null, 74, null, 71, 72, 74, null, 79, null, 76, null, 72, 74, 76, null, 72, null, 77, null, 76, 74, 72, null, null, null];

export function createSong(isVisiting) {
  return {
    stepSeconds: () => 0.19,
    play(e, step, t0, dur) {
      const bar = Math.floor(step / 8) % 4, s = step % 8, ch = CHORDS[bar];
      if (s === 0 || s === 4) e.tone(midiToHz(ch[0] - 12), t0, dur * 3, 'triangle', 0.09, 'music', null, 600);
      if (s % 2 === 1) e.tone(midiToHz(ch[(s >> 1) % 3] + 12), t0, dur * 1.5, 'triangle', 0.035, 'music', null, 2400);
      const m = MELODY[step % MELODY.length];
      if (m && !isVisiting()) e.tone(midiToHz(m), t0, dur * 1.8, 'sine', 0.05, 'music');
    }
  };
}
