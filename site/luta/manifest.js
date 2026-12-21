// Declarative description of the game for the shell: texts, options, HUD.
import { STRINGS } from './presentation/strings.js';

export const MANIFEST = {
  id: 'luta',                      // storage namespace: luta.*
  strings: STRINGS,
  hud: ['score', 'bots', 'lives'],
  howTo: { body: ['hb1', 'hb2', 'hb3'], hands: ['hh1', 'hh2', 'hh3'] },
  settings: {
    level: { def: 0, restart: true },
    time: { def: 0 }
  },
  startFields: [{ key: 'level', label: 'level', number: true, options: [['0', 'lv0'], ['1', 'lv1'], ['2', 'lv2'], ['3', 'lv3']] }],
  settingsFields: [{ key: 'time', label: 'time', number: true, options: [['0', 't0'], ['1', 't1'], ['2', 't2']] }],
  sensLabel: 'reach'
};
