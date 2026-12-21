// Every place of the lab, in the order of the doors.
import { ANIMALS } from './animals.js';
import { BIOMES } from './biomes.js';
import { BODY } from './body.js';
import { CHEMISTRY } from './chemistry.js';
import { PHYSICS } from './physics.js';
import { SPACE } from './space.js';

export const SCENES = [BODY, ANIMALS, SPACE, BIOMES, CHEMISTRY, PHYSICS];

/** The text the card shows and the narrator reads, longer at higher levels. */
export function explain(item, lang, level) {
  const t = item[lang] || item.pt;
  return [t.s, level >= 1 ? t.m : '', level >= 2 ? t.d : ''].filter(Boolean).join(' ');
}
