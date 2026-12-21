// Entry point of the page: the composition root does the rest.
import { GameApp } from '../shared/ui/app.js';
import { LutaGame } from './game.js';
import { MANIFEST } from './manifest.js';

const app = new GameApp(MANIFEST, LutaGame);
// test hooks (used by tests/e2e): read-only peeks, never needed by the game itself
window.__app = app;
