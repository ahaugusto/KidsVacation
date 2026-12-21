# Math Robot v2: technical plan

Spec: `specs/math-robot/spec.md` (MATH-R01 to R12)

## Approach
Migrate the v1 single file without changing behavior: rules into `domain/`, drawing and sound into `presentation/`, common flows into `GameApp`.

## Modules
| File | Content |
|------|---------|
| `domain/problems.js` | `makeProblem`, `makeChoices` (R02, R03) |
| `domain/match.js` | `Match` with `StateMachine`: menu, ready, intro, play, resolve, windup, boom, destroyed, over (R01, R04–R09) |
| `presentation/robot-view.js` | robot look and animation, parts, debris |
| `presentation/gauntlets.js` | gauntlets: position, animation, punch target |
| `presentation/gloves.js` | gloves and re-arm rule (R10) |
| `presentation/arena.js`, `layout.js`, `sounds.js`, `strings.js` | ring, measurements, sounds and soundtrack, texts |
| `game.js` | reactions to events and punches → commands |
| `manifest.js` | settings and shell fields |

## Constitution check
- [x] Privacy · [x] Body, hands, finger, keyboard · [x] PT/EN · [x] Rules in domain/ with tests · [x] Shell, audio, voice and camera from shared/

## Risks
- Subtle behavior differences after migration. Verification: domain tests + e2e + a real-camera game before replacing the live version.
