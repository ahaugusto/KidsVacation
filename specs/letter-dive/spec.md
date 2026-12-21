# Letter Dive (Mergulho das Letras): specification

Id: `DIVE` · Folder: `site/mergulho/` · Status: implemented (v2 architecture) · Storage namespace: `mergulho.*`

## Idea
The child dives to the sea floor for letter blocks and builds a "word canoe" at the surface,
one letter per dive. Diving needs a real deep breath: the camera watches the mouth. A hungry
shark patrols the water and can swallow the diver. Each letter that lands in the canoe is said
aloud, and so is every join: "B com A: BA", "BO com LA: BOLA".

Learns / practices: letters, syllables and how they join into words (phonics); breath control
(deep inhale, holding the breath); hand–eye coordination.

## Rules
| Id | Rule | Criterion | Test |
|----|------|-----------|------|
| DIVE-R01 | Start | Given the GO screen, when GO is touched, then a word (with its picture) is announced and the diver floats at the surface | mergulho-dive.test.js, e2e |
| DIVE-R02 | Dive | Only from the surface during play; one command `dive()` whatever the input | mergulho-dive.test.js |
| DIVE-R03 | Air | Under water the air lasts 16/13/11 s (easy/medium/hard); with the mouth open it drains 3× faster ("Feche a boca!"); at zero the diver rises automatically, no heart lost | mergulho-dive.test.js |
| DIVE-R04 | Grab | Touching the block the canoe needs next grabs it and the diver swims up by itself; any other block bounces away with its name and the needed one said ("Essa é P. Precisamos de M") — no penalty | mergulho-dive.test.js, e2e |
| DIVE-R05 | Canoe + narration | At the surface the letter goes into the canoe and is said. When a syllable (PT) / onset-rime chunk (EN) closes: "B com A: BA" on screen as "B + A = BA"; from the second chunk on, the joins so far: "BO com LA: BOLA". Full word: celebration, +5 points, the canoe sails away, next word | mergulho-dive.test.js |
| DIVE-R06 | Shark | Touching the shark's mouth while under water: the shark lunges, swallows the diver (animated), chews, burps and spits the diver back to the surface. −1 heart of 3; a carried letter goes back to the sea floor; 2.5 s of safety after | mergulho-dive.test.js, e2e |
| DIVE-R07 | Game over | At 0 hearts: score, words and best score shown and said; GO again after 1.5 s | mergulho-dive.test.js |
| DIVE-R08 | No-face option | Setting "Para mergulhar: apontar a mão para o fundo": the hand held 0.35 s below the water line dives (for players who can't use the mouth control, or when the face is too far) | mergulho-dive.test.js |
| DIVE-R09 | Safe surface | The shark never rises above surface + 1.1 units: breathing is always safe | mergulho-dive.test.js |
| DIVE-R10 | Word lists | Every word splits exactly into its chunks (PT syllables, EN onset-rime) | mergulho-dive.test.js |
| DIVE-R11 | Levels | Easy: short words, 1 decoy letter, slow shark that never chases, the needed block glows. Medium: 3 decoys, curious shark. Hard: long words, 5 decoys, 2 sharks that chase. Adventure: one level up every 2 words | manual |
| DIVE-R12 | Character | The diver is the child's avatar from the games page (shared `jogos.avatar`, drawn by `shared/avatar/`), wearing a diving mask; built-in diver while that module is missing | manual |
| DIVE-R13 | Help | Easy: the needed block always glows. Medium/hard: after 2 misses for the same letter (wrong block or a dive that came back empty) the needed block glows and the narrator says "Dica: a letra X está brilhando!"; the count resets when a letter lands in the canoe. An empty dive also says which letter to get (when help is on) | mergulho-dive.test.js |
| DIVE-R14 | Reach | The arm reaches 1.1 / 0.95 / 0.85 units (easy/medium/hard): camera aim is rough for small children | mergulho-dive.test.js |
| DIVE-R15 | Spoken letters | Letters are said by name; vowels are written "ah", "éh", "óh" because the voices read a lone accented vowel as its accent ("é agudo"). PT syllables are said the way they are taught, stressed (lá, té, bó), so the voice does not swallow them ("la" like the article, "te" like "tchi") | mergulho-dive.test.js |

## Breath (domain/breath.js)
| Id | Rule | Test |
|----|------|------|
| BREATH-R01 | Mouth wide open (jawOpen > 0.32) fills the lungs in 1.1 s; full + mouth closed for 0.2 s = dive | mergulho-breath.test.js |
| BREATH-R02 | A short gasp is not enough; a half breath slowly empties | mergulho-breath.test.js |
| BREATH-R03 | Open for 0.25 s = leaking; puffed cheeks (cheekPuff > 0.5) count as closed | mergulho-breath.test.js |
| BREATH-R04 | No face seen: nothing happens, the breath fades, "Mostre o rosto" hint | mergulho-breath.test.js |

The face is read by MediaPipe FaceLandmarker (blendshapes), loaded next to the pose/hands model only when the breath setting is "face" (`manifest.extraModels`, platform rule PLAT-R14). It runs every 2nd frame.

## Controls
- **Body (1.5–2 m)** and **hands near the camera (40–80 cm)**: the hand that moved last steers the diver; a ring shows where it points.
- **Finger/mouse:** tap the sea to dive toward that spot; move to steer; tap GO.

## Known limits
- The face model is reliable up to about 2 m; farther away use "apontar a mão" (DIVE-R08).
- Not yet tested with a real camera on the projector.
