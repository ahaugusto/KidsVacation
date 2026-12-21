// Entry point of the page: the composition root does the rest.
import { GameApp } from '../shared/ui/app.js';
import { MundoGame } from './game.js';
import { MANIFEST } from './manifest.js';

const app = new GameApp(MANIFEST, MundoGame);
// test hooks (used by tests/e2e): read-only peeks, never needed by the game itself
window.__app = app;
