# ADR-0002: Pure domain + events between domain and presentation

**Status:** accepted · 2026-12-16

## Context
In version 1, rules, drawing, sound and speech were mixed in the same function (Math Robot's `answer()` scored, spawned particles, played sounds and spoke). Rules could not be tested without opening a browser.

## Decision
Each game separates:
- `domain/`: state and rules, no DOM, canvas or audio. Receives `bus`, `rng` and a config function by injection. Uses `StateMachine` for its states.
- `presentation/` + `game.js`: subscribes to domain events and reacts with animation, sound and speech; turns input (punches, taps) into domain commands.

## Consequences
- Rules tested with `node --test` in milliseconds, with a fixed seed.
- Changing art, sound or language never touches the rules.
- A few more files and one level of indirection (events). Event names are documented at the top of each `domain/*.js` and in the game's spec.
