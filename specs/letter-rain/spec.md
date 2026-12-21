# Letter Rain: specification (captured from v1)

Id: `RAIN` · Folder: `site/chuva/` · Status: v1, migration planned

## Goal
Letters fall one by one; the child picks the column with their body and blows up the words that form.

## Main rules
| Id | Rule |
|----|------|
| RAIN-R01 | Single-letter blocks; columns always packed down |
| RAIN-R02 | Words count only left→right and top→bottom |
| RAIN-R03 | The feeder picks the next letter to complete 1–4 target words at once, taking turns by progress |
| RAIN-R04 | ~1.7 s per row on easy (5 speeds); fast drop only while dragging down or holding a closed fist |
| RAIN-R05 | A word glows; holding 0.8 s on it explodes it and the narrator says the word |
| RAIN-R06 | A letter stopping in the top row costs 1 heart and clears the top 4 rows; 3 hearts |
| RAIN-R07 | Hard = 10 columns, words up to 10 letters |

## Migration plan
- `domain/board.js` (grid, gravity, word search), `domain/feeder.js` (the "intelligence"), `domain/dictionary.js`.
- The domain with the most logic: top priority for tests.
- Reuse `shared/input/fist.js` (from the Letters migration).
