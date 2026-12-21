# Math Robot: specification

Id: `MATH` · Folder: `site/luta/` · Status: implemented on the new architecture (v2)

## Goal
The child practices arithmetic by punching, with their body, the gauntlet showing the right answer. Every hit breaks a piece off the robot.

## Stories
- As a child, I want to throw real punches in the air to hit the answer and watch the robot fall apart.
- As a child, when I miss, I want a chance to block so I don't lose right away.
- As a parent, I want to choose the level and the time so the problems fit my child.

## Rules and acceptance criteria
| Id | Rule | Criterion | Test |
|----|------|-----------|------|
| MATH-R01 | Start | Given the GO! screen, when the child punches a GO!, then a game starts with 3 hearts and robot 1 drops in from above | luta-match: ready→newGame |
| MATH-R02 | Problems per level | Easy: sums up to 10 with 2 gauntlets; Medium: + and − up to 20 with 3; Hard: 2–10 times tables and ± up to 50 with 4; Adventure goes up one level every 2 robots | luta-problems, luta-match: adventure |
| MATH-R03 | Options | Gauntlets show distinct, non-negative numbers, one right, the others close | luta-problems: choices |
| MATH-R04 | Hit | Punching the right one scores 1 and breaks the next part (antenna, shoulder pads, helmet, jaw, belly plate) | luta-match: right answer |
| MATH-R05 | Robot destroyed | On the 6th part the robot explodes, +1 robot, 1 heart back (max 3), next robot | luta-match: breaking every part |
| MATH-R06 | Miss | Punching a wrong one makes the robot counterattack | luta-match: wrong answer |
| MATH-R07 | Block | In 45% of counterattacks the robot winds up for 3.2 s and an easier problem appears; getting it right blocks (no heart lost, no part broken); missing takes the punch | luta-match: wind-up |
| MATH-R08 | Time | "Plenty" 18/16/22 s, "Normal" 13/11/15 s per level, block 14/10/16 s; "No rush" never attacks; ticking in the last 4 s | luta-match: time out |
| MATH-R09 | Game over | With no hearts, show hits, robots and best; after 1.5 s the AGAIN gauntlets appear | luta-match: three misses |
| MATH-R10 | One punch counts once | After hitting a gauntlet, the glove must leave every gauntlet's reach for 0.12 s before the next punch | e2e: wrist punch |
| MATH-R11 | Speech | Reads the problem ("What is 3 plus 4?"), praises with the answer, explains misses; can be turned off | manual |
| MATH-R12 | Resume | Leaving pause mid-problem reads it again and gloves must re-arm | manual |

## Controls
| Mode | Gesture | Effect |
|------|---------|--------|
| Full body | wrists (relative to shoulders) | gloves on screen; stretch the arm to a gauntlet = punch |
| Hands near camera | each palm centre | gloves; move a hand to a gauntlet = punch |
| Finger / mouse | tap | instant punch where tapped |
| Keyboard | P, Esc, Space | pause |

## Settings
| Key | Default | Restarts? | Options |
|-----|---------|-----------|---------|
| `level` | 0 | yes | 0 Easy, 1 Medium, 2 Hard, 3 Adventure |
| `time` | 0 | no | 0 Plenty, 1 Normal, 2 No rush |
| `sens` | 1 | no | arm reach 0.6–1.6 |

## Domain events (`domain/match.js`)
| Event | Payload | Reaction |
|-------|---------|----------|
| `ready` | | GO! gauntlets, "Punch GO!" |
| `robot` | robot | new robot drops in, says its name |
| `question` | problem, choices, defend | gauntlets slide out, problem read aloud |
| `hit` | value, part, destroyed | POW!, recoil, part flies off, praise |
| `block` | value | BLOCKED!, dizzy robot |
| `wrong` | value | CLANG, gauntlet shakes |
| `windup` | why, problem | charging fist, block warning |
| `attack` | why, problem | giant punch, red flash, laugh |
| `tick` | left | tick sound |
| `destroyed` | robot | explosion, victory |
| `over` | score, bots, best | game over, best saved |
| `again` | | AGAIN gauntlets |
| `score` | | HUD |
