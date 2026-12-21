# ADR-0001: Native ES modules, no bundler or framework

**Status:** accepted · 2026-12-16

## Context
The games run on a static server and are published by one person by copying files. Every current browser supports `<script type="module">`.

## Decision
Use native `import`/`export`, with no Vite, Webpack, React or compiled TypeScript. Every file in `site/` is served as is. `package.json` exists only for tests and lint.

## Consequences
- Deploy = copy `site/`. Nothing to compile, nothing to break in a build.
- More HTTP requests (about 25 small files); negligible over HTTP/2.
- Opening the page by double-clicking the file no longer works (modules need http). To play on a laptop without a server: `npx http-server site`.
- Types: JSDoc on public contracts; `// @ts-check` can be enabled later without changing the architecture.
