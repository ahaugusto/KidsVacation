// Declarative description of the Discovery Lab for the shell: texts, options, HUD.
import { STRINGS } from './presentation/strings.js';

export const MANIFEST = {
  id: 'lab',                       // storage namespace: lab.*
  landscape: true,                 // the lab is wide: phones are asked to lie down
  strings: STRINGS,
  hud: ['found', 'medals'],
  howTo: { body: ['hb1', 'hb2', 'hb3'], hands: ['hh1', 'hh2', 'hh3'] },
  settings: { level: { def: 0, restart: true } },
  startFields: [{ key: 'level', label: 'level', number: true, options: [['0', 'lv0'], ['1', 'lv1'], ['2', 'lv2']] }],
  sensLabel: 'reach'
};
