# KidsVacation: Software Design Document (SDD)

Version 2.0 · 2026-12-16 · status: proposed, with Math Robot already migrated as the reference game

## 1. Context and goals

Games a child plays with their body, shown on a projector or TV. A phone or laptop camera watches the child, a pose detector (MediaPipe) turns body movement into commands, and the game answers with animation, sound and speech.

In version 1 every game was a single 750–950 line `index.html`. It worked, but about 40% of the code was repeated across the four games (language, voices, settings, audio, camera, pause, camera preview, particles). A camera fix had to be made four times, and no rule had a test.

This version defines:

1. a **process** driven by specifications (Spec-Driven Development, section 2);
2. a layered **architecture** with a shared core and games as plugins (sections 3–5);
3. explicit **engineering patterns**, tests and recorded decisions (sections 6–9).

### Quality attributes (in priority order)

| # | Attribute | Target |
|---|-----------|--------|
| Q1 | Child safety and privacy | Video never leaves the device; no personal data is collected |
| Q2 | Playable with the body | Under 150 ms from movement to response; works from 0.4 m (hands) to 3 m (full body) |
| Q3 | Easy to evolve | A new game reuses the shell, audio, voice and camera without copying code |
| Q4 | Reliable rules | Each game's rules covered by unit tests that run without a browser |
| Q5 | Simple deployment | Static files, no build step; copying `site/` to a server is enough |
| Q6 | Accessibility | Also playable with finger, mouse and keyboard; text and speech in Portuguese and English |

## 2. Process: Spec-Driven Development

Every change starts in writing, before code. Artifacts live in `specs/`:

```
specs/
  constitution.md        principles no spec may break
  _template/             templates for spec.md, plan.md and tasks.md
  platform/spec.md       what the shared core guarantees to every game
  <game>/spec.md         WHAT: stories, rules and acceptance criteria (Given/When/Then)
  <game>/plan.md         HOW: modules touched, new events, risks
  <game>/tasks.md        small, verifiable steps, each with its test
```

Flow of a change:

1. **Specify**: update `spec.md` with the story and acceptance criteria. Each criterion gets an id (`MATH-R07`).
2. **Plan**: in `plan.md`, state which modules change and why, checked against the constitution.
3. **Break into tasks**: `tasks.md`, each task small and paired with the test that proves it done.
4. **Implement with tests**: tests cite the criterion id; domain rules get unit tests, screen flows get e2e tests.
5. **Review and ship**: `npm test`, `npm run lint`, `npm run e2e`, then copy `site/` to the server.

## 3. Architecture

### 3.1 Context

```
 Child ──movement──► Device camera ──video (local only)──► Browser
                                                            │
                     jsDelivr CDN / Google Storage ◄───────┤  (downloads the detector once)
                                                            │
                     Static HTTPS server         ◄─────────┘  (HTML, JS, CSS)
                                                            │
 Projector / TV ◄──────────── picture + sound + voice ──────┘
```

There is no backend. The only persistent state is the browser's `localStorage`.

### 3.2 Layers

```
┌──────────────────────────────────────────────────────────────────┐
│ Game page        site/<game>/index.html + main.js                │  entry point
├──────────────────────────────────────────────────────────────────┤
│ Composition      shared/ui/app.js  (GameApp)                     │  wires everything, common flows
├───────────────────────────────┬──────────────────────────────────┤
│ Game presentation             │ Shared shell                     │
│ <game>/game.js                │ shared/ui/shell.js, strings.js   │
│ <game>/presentation/*         │                                  │
├───────────────────────────────┴──────────────────────────────────┤
│ Game domain       <game>/domain/*   pure rules, no DOM           │
├──────────────────────────────────────────────────────────────────┤
│ Shared services                                                  │
│ core/   (events, state machine, settings, i18n, loop, random)    │
│ audio/  (engine, sequencer, narrator)                            │
│ input/  (camera, vision, mappers, pointers, tracker)             │
│ render/ (surface, drawing, particles, camera preview)            │
├──────────────────────────────────────────────────────────────────┤
│ Platform: Canvas 2D, Web Audio, Web Speech, getUserMedia,        │
│ MediaPipe Tasks Vision, localStorage                             │
└──────────────────────────────────────────────────────────────────┘
```

**Dependency rule:** a layer only imports layers below it. The domain imports only `shared/core`. Nothing in `shared/` imports a game. Section 8 explains how this is checked.

### 3.3 Folder structure

```
KidsVacation/
  site/                       published root (any static HTTPS server)
    index.html                games page
    shared/
      core/      events.js  state-machine.js  settings.js  storage.js  i18n.js  loop.js  random.js  math.js
      audio/     audio-engine.js  sequencer.js  narrator.js
      input/     camera.js  vision.js  mappers.js  pointers.js  tracker.js
      render/    surface.js  draw.js  particles.js  cam-preview.js
      ui/        app.js  shell.js  shell.css  strings.js
    luta/                     Math Robot, migrated (reference)
      index.html  main.js  manifest.js  game.js
      domain/        match.js  problems.js
      presentation/  strings.js  sounds.js  layout.js  arena.js  robot-view.js  gauntlets.js  gloves.js
    corrida/ letras/ chuva/   still version 1 (one file each); migration in specs/*/tasks.md
  specs/                      Spec-Driven Development (section 2)
  docs/SDD.md, docs/adr/      this document and the decisions
  tests/                      unit (node:test) and e2e (Playwright)
```

Folder names are the games' Portuguese names: `corrida` = Run!, `letras` = Alligator Letters, `luta` = Math Robot, `chuva` = Letter Rain.

## 4. Shared modules

| Module | Responsibility | Pattern |
|--------|----------------|---------|
| `core/events.js` `EventBus` | Publish and subscribe to named events | Observer |
| `core/state-machine.js` `StateMachine` | Named states with enter/update/exit and timers | State |
| `core/settings.js` `Settings` | Settings schema with defaults, persistence and change events | Observable + Schema |
| `core/storage.js` `Storage` | Namespaced key-value (`luta.`, `jogos.`); swappable backend for tests | Repository + Adapter |
| `core/i18n.js` `I18n` | PT/EN dictionaries, `t()` with functions, `?lang=`, `{name}` filling | Strategy (dictionary) |
| `core/loop.js` `GameLoop` | rAF with clamped dt; pause stops updates but keeps drawing | Game Loop |
| `core/random.js` `createRng` | Injectable randomness, seeded in tests | Dependency Injection |
| `audio/audio-engine.js` `AudioEngine` | Lazy context, music and effects buses, `tone()` and `noise()` | Facade |
| `audio/sequencer.js` `Sequencer` | Schedules notes 200 ms ahead on the audio clock | Strategy (song) |
| `audio/narrator.js` `Narrator` | Speaks with the most natural voice for the language, or the chosen one | Facade |
| `input/camera.js` `Camera` | `<video>`, stream and "new frame?" | Service |
| `input/vision.js` `Vision` | Loads MediaPipe and models on demand, GPU→CPU fallback | Facade + Lazy Load |
| `input/mappers.js` | Pure functions: wrists and palms → screen points 0..1 | Pure functions |
| `input/tracker.js` `CameraTracker` | Per frame: detect, count tracking loss, produce pointers | Strategy (body, hands) |
| `input/pointers.js` `PointerSet` | On-screen "hands" with smoothing, velocity and expiry | Value objects |
| `render/*` | DPR-aware canvas, drawing helpers, particles, camera preview | Helpers |
| `ui/shell.js` `Shell` | Builds and controls HUD, start card, settings and pause from the manifest | Builder + View |
| `ui/app.js` `GameApp` | Composition root; start, pause, language and restart flows | Composition Root + Mediator + Template Method |

### 4.1 Game contract

`GameApp` calls the game's hooks in a fixed order (Template Method):

```js
class MyGame {
  constructor(ctx) {}        // ctx: bus, t, settings, store, rng, audio, say, pointers, particles, surface, flash, hud...
  idle() {}                  // still screen before the first "Play"
  ready() {}                 // "GO!" screen (start and every restart)
  update(dt, time) {}        // simulation; not called while paused
  render(cx, time) {}        // drawing; always called
  pointerDown(x, y) {}       // tap or click
  onResume({ restart }) {}   // when leaving pause
  onCameraLost(mode) {}      // ~2 s without seeing the child
  resize(surface) {}
  previewSfx(kind) {}        // sound when the volume slider moves
  song                       // object for the Sequencer
}
```

And it declares what the shell shows in a manifest (Builder). Example, `luta/manifest.js`:

```js
export const MANIFEST = {
  id: 'luta', strings: STRINGS, hud: ['score', 'bots', 'lives'],
  settings: { level: { def: 0, restart: true }, time: { def: 0 } },
  startFields: [{ key: 'level', label: 'level', number: true, options: [['0','lv0'], ['1','lv1'], ['2','lv2'], ['3','lv3']] }],
  settingsFields: [{ key: 'time', label: 'time', number: true, options: [['0','t0'], ['1','t1'], ['2','t2']] }]
};
```

A new game is a folder with a 12-line `index.html`, a 3-line `main.js`, a manifest, rules in `domain/` and drawing in `presentation/`.

## 5. Main flows

### 5.1 Per frame

```
GameLoop.frame
  ├─ beforeUpdate: CameraTracker.poll() → mappers → PointerSet.see(id, x, y)
  ├─ update (unless paused): PointerSet.update → Particles.update → game.update
  │     game.update: detect punches/taps → domain commands → domain emits events
  │     → reactions (animation, sound, speech)
  └─ render: game.render(cx)
```

### 5.2 Domain and presentation talk through events (Math Robot)

```
Match.answer(value) ──► 'hit' {part, destroyed} ──► RobotView.recoil, Debris.breakOff, sfx.punch, "Yes! 7"
                    ├─► 'wrong' → 'windup'     ──► fist charging, "Counterattack!"
                    └─► 'wrong' → 'attack'     ──► giant punch, red flash, −1 heart
Match.update(dt)    ──► 'tick', 'destroyed', 'over', 'again'
```

So the rule "a right answer breaks a part" is tested without a canvas, and changing the robot's art never touches the rule.

### 5.3 Pause and restart (same in every game)

- ⏸, P, Esc or Space toggle; a hidden tab pauses by itself.
- ⚙ opens the settings card in pause mode; clicking outside resumes.
- A setting marked `restart: true` (level, language) restarts only when the child resumes, and the panel says so.

## 6. Data and persistence

| Key | Scope | Meaning |
|-----|-------|---------|
| `jogos.lang` | all games | `'pt'` or `'en'`; `?lang=` in the URL wins |
| `jogos.voice.pt`, `jogos.voice.en` | all games | chosen voice name |
| `jogos.rate`, `jogos.music`, `jogos.sfx` | all games | speech rate and volumes |
| `jogos.musicOff` | all games | `true` while the 🎵 button has the music off (the volume is kept) |
| `jogos.player` | all games | optional player name; fills `{name}` in texts and speech, or disappears with its comma |
| `<game>.mode`, `.facing`, `.sens`, `.inv`, `.prev`, `.speak` | per game | control settings |
| `<game>.best`, `.level`... | per game | records and game options |

Keys are the same as in version 1, so records and preferences survive the upgrade.

## 7. Security and privacy

- Video is processed in the browser (MediaPipe in WASM/GPU). No frame is sent to any server.
- The camera requires HTTPS (or `localhost`).
- The child's name is optional, typed on the device and stored only there. No real name is in the code.
- External dependencies: only MediaPipe (version pinned in `vision.js`) and the Baloo 2 font. Recommendation: self-host both (ADR-0003) to avoid depending on a CDN and to enable Subresource Integrity.
- No accounts, analytics or ads.

## 8. Quality and tests

| Level | Tool | Covers | Command |
|-------|------|--------|---------|
| Unit | `node:test` | each game's domain, mappers, core | `npm test` |
| Lint | ESLint | common errors, undefined variables | `npm run lint` |
| E2E | Playwright + headless Chrome | full flow with finger and simulated wrist, pause, language switch, player name, no console errors, no unexpected network requests | `npm run serve` and `npm run e2e` |
| Manual | phone + projector | real camera, light, distance | checklist in `specs/platform/spec.md` |

Dependency rule: the domain must not import `presentation/`, `ui/`, `render/`, `audio/` or `input/`. Today this is checked in review; the next step is an ESLint `no-restricted-imports` rule.

Current status: 26 unit tests and 16 e2e checks passing.

## 9. Decisions (ADRs)

| # | Decision | File |
|---|----------|------|
| 0001 | Native ES modules, no bundler or framework | `docs/adr/0001-no-build.md` |
| 0002 | Pure domain + events between domain and presentation | `docs/adr/0002-domain-events.md` |
| 0003 | MediaPipe Tasks Vision pinned to 1.2.3 | `docs/adr/0003-mediapipe.md` |
| 0004 | Gradual migration (Strangler Fig), one game at a time | `docs/adr/0004-gradual-migration.md` |

## 10. Roadmap

1. **Done:** shared core, shell, Math Robot migrated, tests, configurable player name.
2. Migrate Alligator Letters (reuses pointers and "grab with a closed fist"); extract `input/fist.js` for Letters and Rain.
3. Migrate Letter Rain (domain: grid, gravity, letter feeder, word search).
4. Migrate Run! (domain: lanes, obstacles, pose breaks; extract `input/gestures.js` with jump, duck and finger swipes).
5. Games page reads a `site/games.json` list instead of fixed cards.
6. Optional: make the site a PWA (works offline after the first visit) and self-host MediaPipe.
