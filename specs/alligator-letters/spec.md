# Alligator Letters: specification (captured from v1)

Id: `LETTERS` · Folder: `site/letras/` · Status: v1, migration planned

## Goal
Spell the word for the picture by grabbing letter blocks before the alligator arrives.

## Main rules (to be detailed as criteria during migration)
| Id | Rule |
|----|------|
| LETTERS-R01 | Picture (emoji) + slots; blocks with the word's letters plus extra letters |
| LETTERS-R02 | Grab: closed fist (default) or hold the cursor 0.7 s on a block; opening the hand drops it |
| LETTERS-R03 | A block snaps into its matching slot; held over a wrong slot for 0.45 s it is rejected and costs 3 s |
| LETTERS-R04 | The alligator walks toward the child as the timer; 3 lives |
| LETTERS-R05 | Easy/medium/hard levels + "My words" |
| LETTERS-R06 | Speaks words and letters; in body mode the kid runs to the block |

## Migration plan
- `domain/round.js`: word, slots, blocks, snapping, penalty, time, lives.
- `domain/words.js`: lists per language and level, custom words.
- Extract closed-fist detection (crop around the wrist + 2nd HandLandmarker) to `shared/input/fist.js`, also used by Letter Rain.
- `presentation/`: alligator, kid, blocks, block flying in an arc.
