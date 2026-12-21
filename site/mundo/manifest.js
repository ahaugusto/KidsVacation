// Declarative description of the game for the shell: texts, options, HUD.
import { STRINGS } from './presentation/strings.js';

export const MANIFEST = {
  id: 'mundo',                     // storage namespace: mundo.*
  strings: STRINGS,
  hud: ['passport', 'stars'],
  howTo: { body: ['hb1', 'hb2', 'hb3'], hands: ['hh1', 'hh2', 'hh3'] },
  settings: {
    play: { def: 'free', restart: true },
    speed: { def: 1 }
  },
  startFields: [{ key: 'play', label: 'play', options: [['free', 'pFree'], ['quest', 'pQuest']] }],
  settingsFields: [{ key: 'speed', label: 'speed', number: true, options: [['0', 's0'], ['1', 's1'], ['2', 's2']] }],
  sensLabel: 'reach',
  musicScale: 0.45
};
