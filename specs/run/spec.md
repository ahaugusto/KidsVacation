# Run!: specification (captured from v1)

Id: `RUN` · Folder: `site/corrida/` · Status: v1, migration planned

## Goal
A three-lane prehistoric runner: the child really jumps, ducks and steps sideways.

## Main rules
| Id | Rule |
|----|------|
| RUN-R01 | Lane = body position relative to the calibrated centre (in shoulder widths) |
| RUN-R02 | Jump = hips rise; duck (forward roll) = shoulders drop; hands up = restart |
| RUN-R03 | Log = jump; pterosaur = duck; rock/triceratops = change lanes; eggs = coins |
| RUN-R04 | Pose break every 35–45 s: obstacles stop, the child holds 2 poses |
| RUN-R05 | One-hand mode: hold the hand still for 2 s, then swipe the finger like on a phone |
| RUN-R06 | Auto pause when the body or hand is lost |

## Migration plan
- `domain/run.js` (lanes, jump physics, speed, collisions), `domain/spawner.js`, `domain/pose-break.js`.
- Extract jump, duck, side and finger-swipe detectors to `shared/input/gestures.js` (tested with recorded landmarks).
- Needs a different pointer mode ("gestures" instead of "gloves"): a new `CameraTracker` strategy, without changing the tracker.
