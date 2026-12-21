# Shared platform: specification

Id: `PLAT` · Folder: `site/shared/` · Status: implemented (used by Math Robot)

What the core guarantees to every game built on `GameApp`.

| Id | Rule | Criterion | Test |
|----|------|-----------|------|
| PLAT-R01 | Language | Given `?lang=en` in the URL, when the page opens, then everything is in English and `jogos.lang` becomes `en` | core.test.js, e2e |
| PLAT-R02 | Language mid-game | Given a game in progress and paused, when the language changes, then the game restarts at the GO! screen on resume | e2e |
| PLAT-R03 | Pause | When P, Esc, Space or ⏸ is used, then the game stops updating and speech stops | e2e |
| PLAT-R04 | Auto pause | When the tab is hidden, then the game pauses | manual |
| PLAT-R05 | Restarting settings | Given a `restart: true` setting changed while paused, then a notice shows and the game restarts on resume | manual |
| PLAT-R06 | Persistence | Game settings live in `<id>.*`; voice, rate, volumes, language and player name in `jogos.*` | core.test.js |
| PLAT-R07 | Natural voice | With no saved choice, use the language's voice with Natural/Neural/Online/Google in its name, preferring BR/US | core.test.js |
| PLAT-R08 | Body → pointers | A wrist at shoulder centre height maps to the screen centre; the image is mirrored; "swap" undoes it | mappers.test.js |
| PLAT-R09 | Hands → pointers | The palm centre is the pointer; the child's left hand has id `L` | mappers.test.js |
| PLAT-R10 | Tracking loss | After 60 frames without seeing the child, the game receives `onCameraLost` | manual |
| PLAT-R11 | Camera errors | Permission denied or no HTTPS show a clear message on the start card | manual |
| PLAT-R12 | Nothing leaves | No requests beyond the site's files, the font and MediaPipe | e2e (request list) |
| PLAT-R13 | Player name | Given a name typed on the games page or in ⚙, then `{name}` in texts and speech becomes the name; with no name it disappears with its comma ("Way to go!") | core.test.js, e2e |
| PLAT-R14 | Extra models | Given `manifest.extraModels(settings)` returns `['face']`, then FaceLandmarker is loaded with the main model and each frame the game's `onTrack(res)` gets `res.extra.face = { jaw, puff, close, mouth }` (null with no face) | mergulho-breath.test.js |
| PLAT-R15 | Back to the menu | A 🏠 button stays in the top-left corner on every screen of every game (start, playing, paused) and opens the games menu (`../`) | e2e |
| PLAT-R16 | Sound buttons | 🗣️ and 🎵 buttons next to 🏠 are always visible; 🗣️ flips the game's `speak` setting and stops speech at once, 🎵 flips the shared `musicOff` flag (music bus to 0, effects untouched); moving the music slider above 0 turns music back on; a red stripe shows "off" | e2e |

## Manual real-camera checklist (before publishing)
1. Phone propped up 2.5 m away, light in front. Open the game over HTTPS, "Full body", "Turn on the camera".
2. Check the corner preview with the yellow skeleton.
3. Play a full game; leave the frame for 3 s (it should say "I can't see you").
4. Repeat with "Hands near the camera" at 60 cm.
5. Change language and voice in ⚙; check that speech follows.
