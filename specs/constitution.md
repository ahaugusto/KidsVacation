# KidsVacation Constitution

Principles for every game and every change. A spec that contradicts one of them must first change this constitution, explicitly.

1. **The child comes first.** No ads, accounts, data collection or video upload. The camera is processed on the device only. The child's name is optional, typed on the device and stored only there; no real name lives in the code.
2. **The body is the controller.** Every game works with the full body (2–3 m) and with hands near the camera (0.4–0.8 m), and also with finger, mouse and keyboard.
3. **Mistakes don't punish too hard.** There is always a clear second chance (hearts, blocking, restart with a gesture). Messages are short, positive and spoken.
4. **Bilingual from day one.** Every visible or spoken text exists in Portuguese and English under the same key.
5. **Original.** Characters, music and art are our own (synthesized or drawn in code), never copies of existing games.
6. **Rules without a screen.** Each game's rules live in `domain/`, with no DOM, canvas or audio, and have unit tests.
7. **Reuse before copying.** If two parts need the same thing, it goes into `site/shared/`.
8. **Static and simple.** No build step; the site is a folder of files (ADR-0001).
9. **Pause always works.** ⏸, P, Esc, Space and switching tabs pause; nothing happens to the child off screen.
10. **Specify, then code.** Every change starts in `specs/<game>/spec.md` with an identified acceptance criterion.
