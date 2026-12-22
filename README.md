# KidsVacation

**Camera-controlled educational games for kids.** Children play by moving their whole body (or just their hands) in front of a phone or laptop camera, with the picture on a TV or projector. Pose and hand tracking run entirely in the browser with [MediaPipe](https://ai.google.dev/edge/mediapipe/solutions/vision/pose_landmarker), so no video ever leaves the device.

![Games page](docs/images/games-page.jpg)

| Math Robot: punch the right answer | Every hit knocks a piece off |
|---|---|
| ![Math Robot](docs/images/math-robot-play.jpg) | ![POW](docs/images/math-robot-hit.jpg) |

## The games

| Game | What the child does | Learns / practices | Folder | Architecture |
|------|---------------------|--------------------|--------|--------------|
| **Math Robot** | Punches the robot's gauntlet showing the right answer; each hit breaks a part, a miss triggers a counterattack you can block | addition, subtraction, times tables | `site/luta/` | v2 (modular) |
| **Run!** | Jumps, ducks and steps sideways in a three-lane dinosaur runner, with "hold this pose" breaks | coordination, exercise | `site/corrida/` | v1 |
| **Alligator Letters** | Grabs letter blocks with a closed fist and spells the word before the alligator arrives | spelling | `site/letras/` | v1 |
| **Letter Dive** | Breathes in deep, closes the mouth to dive, grabs the letter the canoe needs and dodges a hungry shark; every syllable join is said aloud | letters, syllables, breath control | `site/mergulho/` | v2 (modular) |
| **Letter Rain** | Steers falling letters into columns and blows up the words that form | spelling, reading | `site/chuva/` | v1 |
| **Around the World** | Points a hand to walk (or sail) their own character across the world map, stops on a country to go in, opens bubbles about language, food, festivals, places and animals, and collects passport stamps; optional clue missions | geography, cultures, languages | `site/mundo/` | v2 (modular) |
| **Discovery Lab** | Holds up a hand as a magnifying glass and explores: the body in layers (senses, muscles, bones, organs), hidden animals, the Solar System, forests and biomes, kitchen chemistry and forces; every find is a narrated card | biology, astronomy, ecology, chemistry, physics | `site/lab/` | v2 (modular) |

All games: Portuguese and English (text and speech), full-body or hands-near-camera modes, finger/mouse/keyboard fallback, pause anywhere, synthesized soundtrack and effects, optional player name used in praise.

## Engineering highlights

- **Spec-Driven Development.** A [constitution](specs/constitution.md), per-game specs with numbered Given/When/Then criteria, plans and task lists in [`specs/`](specs/). Tests cite the criterion they prove.
- **Software Design Document.** Layers, modules, patterns, data, privacy and roadmap in [`docs/SDD.md`](docs/SDD.md), with [Architecture Decision Records](docs/adr/).
- **Layered, modular core** in [`site/shared/`](site/shared/): event bus, state machine, settings schema, i18n, game loop, audio engine and look-ahead music sequencer, text-to-speech narrator, camera, MediaPipe facade, pure landmark mappers, pointer smoothing.
- **Pure domain, reactive presentation.** Game rules (`domain/`) have no DOM, canvas or audio; they emit events and the presentation reacts. Rules are unit-tested with a seeded RNG.
- **Patterns where they earn their keep:** Observer, State, Strategy, Facade, Builder, Template Method, Repository, dependency injection by hand (no framework).
- **No build step.** Native ES modules served as static files (ADR-0001). Deploying is copying `site/`.
- **Gradual migration** (Strangler Fig, ADR-0004): Math Robot runs on the new architecture; the other three keep working while they wait their turn.

```
site/
  shared/   core/ audio/ input/ render/ ui/      reusable platform
  luta/     domain/ presentation/ game.js manifest.js main.js index.html
specs/      constitution, templates, platform + one folder per game
docs/       SDD.md, adr/, images/
tests/      unit (node:test) + e2e (Playwright)
```

## Run it

```bash
npx http-server site -p 8080
# open http://localhost:8080/
```

The camera only works on `localhost` or over HTTPS. For a TV: open the site on the phone (HTTPS), prop the phone 2–3 m away facing the child, and mirror the screen.

## Test it

```bash
npm install
npm test               # 26 unit tests (rules, mappers, core), no browser needed
npm run lint
npm run serve &        # then:
npm run e2e            # 16 checks in headless Chrome (set CHROME=/path/to/chrome if needed)
node tests/e2e/lab.e2e.mjs   # Discovery Lab: doors, dwell, card, layers, keyboard, English
```

## Deploy

Copy the contents of `site/` to any static HTTPS host (Caddy, Nginx, GitHub Pages, Netlify). Nothing to compile.
For your own server, [`server/caddy/Caddyfile`](server/caddy/Caddyfile) adds the security headers (CSP, HSTS,
camera-only Permissions-Policy), blocks private files and proxies the optional narrator voice
([`server/narrador/`](server/narrador/)). [`server/deploy/publish.sh`](server/deploy/publish.sh) installs a checkout
on a Debian + Caddy server with a full backup first and an automatic rollback if any check fails.

## Add a game

1. Write `specs/<game>/spec.md` from [`specs/_template/`](specs/_template/).
2. Create `site/<game>/` with `index.html`, `main.js`, `manifest.js`, `game.js`, `domain/`, `presentation/` (follow `site/luta/`).
3. Add `tests/<game>-*.test.js`.
4. Add a card to `site/index.html`.

## Privacy

No accounts, analytics, ads or uploads. Camera frames are processed locally. The player name is optional and stored only in the browser's `localStorage`.

## Security

See [docs/SECURITY.md](docs/SECURITY.md): the audit, the guardrails and how to check them before publishing.

## Author

Created by **Augusto Alves Brasil**, Senior Product Designer and Product Manager.
[Portfolio](https://augustobrasil.com/) · [LinkedIn](https://linkedin.com/in/augustoalvesbrasil) · [Play the games](https://kidsvacation.augustobrasil.com/)

## License

[MIT](LICENSE). Exception: the country data in `site/mundo/data/world.js` is derived from
[world-countries](https://github.com/mledoze/countries) (ODbL 1.0) and Natural Earth shapes via
[world-atlas](https://github.com/topojson/world-atlas) (public domain); it stays under the ODbL.
