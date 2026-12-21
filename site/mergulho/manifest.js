// Declarative description of the game for the shell: texts, options, HUD.
import { STRINGS } from './presentation/strings.js';

export const MANIFEST = {
  id: 'mergulho',                  // storage namespace: mergulho.*
  landscape: true,                 // the sea is wide: phones are asked to lie down
  strings: STRINGS,
  hud: ['score', 'words', 'lives'],
  howTo: { body: ['hb1', 'hb2', 'hb3'], hands: ['hh1', 'hh2', 'hh3'] },
  settings: {
    level: { def: 0, restart: true },
    breath: { def: 'face' }
  },
  startFields: [
    { key: 'level', label: 'level', number: true, options: [['0', 'lv0'], ['1', 'lv1'], ['2', 'lv2'], ['3', 'lv3']] },
    { key: 'breath', label: 'breath', options: [['face', 'b0'], ['hand', 'b1']] }
  ],
  // the breath is seen on the face: load the face model next to the pose/hands one
  extraModels: settings => (settings.get('breath') === 'face' ? ['face'] : []),
  sensLabel: 'reach'
};
