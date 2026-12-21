# Discovery Lab: specification

Id: `LAB` · Folder: `site/lab/` · Status: implemented (v2 architecture)

## Goal
The child explores science with a magnifying glass held in a raised hand (or a finger or the mouse): the human body in layers, hidden animals, the Solar System, forests and biomes, kitchen chemistry and physics. No timer, no losing: the reward is finding everything a place has to show.

## Stories
- As a child, I want to move a magnifier with my hand and see what is hidden underneath (organs under the skin, animals behind leaves, planets in the dark sky, molecules in the cake, forces on the playground).
- As a child, I want every discovery to be read aloud with a picture, so I learn even before I can read.
- As a child, I want stars and medals for exploring a whole place, and to see my own character as the scientist.
- As a parent, I want to pick a level so the explanations fit my child's age.

## Rules and acceptance criteria
| Id | Rule | Criterion | Test |
|----|------|-----------|------|
| LAB-R01 | Dwell | Holding the magnifier still on a target for its time fires once; it fires again only after leaving | lab-explore: Dwell |
| LAB-R02 | Discover | Given a place, when the magnifier rests on a thing for 0.8 s (level 0), 1.0 s (1) or 1.2 s (2), then it is discovered: card with picture, name, tag and text; narrated; saved in `lab.found` | lab-explore, e2e |
| LAB-R03 | Again | A thing found before is shown and read again, without counting twice | lab-explore |
| LAB-R04 | Body layers | The body has 4 layers (skin and senses, muscles, bones, organs) switched by side buttons; a thing is reachable only in its layer | lab-explore, e2e |
| LAB-R05 | Levels | Level 0 (4–6), 1 (7–9), 2 (10+): higher levels add things and add sentences (`s`, `+m`, `+d`) | lab-explore |
| LAB-R06 | Hidden animals | Each visit draws creatures into slots of their own zone (tree, bush, grass, pond, flowers, soil, sky), never repeating; the place counts every kind met, over many visits | lab-explore |
| LAB-R07 | Medal | Finding everything in a place gives its medal once (sound, confetti, speech) | lab-explore |
| LAB-R08 | Trophy | All six medals: one final celebration | lab-explore |
| LAB-R09 | Bilingual content | Every thing has name and text in pt and en, with the same optional parts | lab-explore |
| LAB-R10 | Targets apart | Two things of the same layer are never closer than the smaller reach; when reaches overlap, the nearest centre wins | lab-explore |
| LAB-R11 | Doors and buttons | Resting on a door (lab) or button (🔬 back to the lab, layers) for 0.9 s, or tapping it, activates it | e2e |
| LAB-R12 | Card stays out of the way | The card is placed on the side away from the thing and closes 4 s after the magnifier moves on (or 30 s, or ×) | e2e |
| LAB-R13 | Hints | Undiscovered things sparkle: always at level 0, after 20 s without a find at level 1, after 45 s at level 2; after 40 s the narrator says how many are left | manual |
| LAB-R14 | Child-safe pictures | All pictures are drawn in code (no image files, no downloads). The body is always dressed outside; the inner layers are schematic (muscle shapes, bones, organs) with no skin details | review |
| LAB-R15 | Player | The player's character (shared avatar) is the scientist in the lab; the body uses its skin, hair, eye and clothes colours; speech uses the name's pronunciation | manual |
| LAB-R16 | Clickable sources | Every card lists its sources as links (content/sources.js) that open in a new tab | e2e
| LAB-R17 | Steady magnifier | Once the ring starts to fill, the magnifier snaps onto the thing and holds still (hand jitter ignored) until 1.5 s after the discovery, or until the hand goes 1.6 lens radii away | e2e
| LAB-R18 | Explored areas | Found things are shown clear (the hidden layer shows through, gold outline); only unexplored areas keep the mist/shade. A found biome clears its whole column except an unfound special | screenshot
| LAB-R19 | Hand on buttons | Over buttons and doors the pointer is a pointing hand, not the magnifier | e2e
| LAB-R20 | Body coverage | The body has 43 things over 4 layers (9 skin and senses, 9 muscles, 13 bones, 12 organs and systems incl. vessels, nerves, windpipe, bladder) | unit (LAB-R10) + e2e

## Controls
| Mode | Gesture | Effect |
|------|---------|--------|
| Full body | the highest wrist (a raised hand) | holds the magnifier; switching needs the other hand clearly higher |
| Hands near camera | the highest open palm | holds the magnifier |
| Finger / mouse | move / drag; tap | magnifier follows; a tap discovers or presses at once |
| Keyboard | arrows, Enter, Backspace, P/Esc/Space | move the magnifier, tap, back to the lab, pause |

## Settings (manifest)
| Key | Default | Restarts? | Options |
|-----|---------|-----------|---------|
| `level` | 0 | yes | 0 Little scientist, 1 Explorer, 2 Scientist |

## Domain events
| Event | Payload | Presentation reaction |
|-------|---------|-----------------------|
| `enter` | scene, items, layer | redraw both layers, say what the place is |
| `hub` | | back to the six doors |
| `layer` | layer | redraw the hidden layer, say its name |
| `discover` | item, first, found, total | sparkles, card, narration, save |
| `complete` | scene | medal sound, confetti, speech |
| `all` | | trophy |

## Content and sources
Facts are short, checked and written for children, in `site/lab/content/` (one file per place). Sources shown on each card: NASA Space Place and NASA Science (space, gravity), KidsHealth / Brasil Escola / Smithsonian (body), ICMBio / National Geographic Kids (animals), IBGE Educa / Embrapa / WWF-Brasil (biomes), UFMG Ciência no Ar and Ciência Hoje das Crianças (kitchen chemistry), Inmetro (units). Space is not to scale and the card says so. Experiments with fire or vinegar say "only with an adult".

## Out of scope
- Real photographs (would need verified licences and downloads; drawings keep it offline and safe).
- Quizzes or timers: the lab is for exploring.
