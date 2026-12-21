# ADR-0004: Gradual migration (Strangler Fig), one game at a time

**Status:** accepted · 2026-12-16

## Context
Four games are already live and played daily. Rewriting everything at once risks breaking what works.

## Decision
The new site lives alongside the old games. `site/luta/` already uses the new architecture; `corrida/`, `letras/` and `chuva/` stay single-file until their turn. Each migration has a spec, plan and tasks, and only replaces the live version after passing tests and a real-camera game. `localStorage` keys do not change.

## Consequences
- No day without working games.
- For a while some code is duplicated between the old games and `shared/`. It disappears when the last game migrates.
