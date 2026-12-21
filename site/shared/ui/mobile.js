// Phone helpers shared by every game page (the v1 single-file games and the v2 shell).
// - pixelRatio(): canvases never draw more than 2 device pixels per CSS pixel (3x phones were slow)
// - topClear(): how many CSS pixels at the top the corner buttons and the HUD cover
// - goFullscreen(): on phones, the game fills the screen (no address bar) once the child taps Play
// - rotateHint(): for games that only fit lying down, asks to turn the phone when it stands up

export const isTouch = () => matchMedia('(pointer:coarse)').matches || navigator.maxTouchPoints > 0;
/** A phone (or small tablet) held in the hand: touch and a short screen side. */
export const isPhone = () => isTouch() && Math.min(screen.width, screen.height) < 820;
export const pixelRatio = () => Math.min(devicePixelRatio || 1, 2);

let probe = null;
/** The notch / rounded-corner safe area in CSS pixels. */
export function insets() {
  if (typeof document === 'undefined') return { top: 0, right: 0, bottom: 0, left: 0 };
  if (!probe) {
    probe = document.createElement('div');
    probe.style.cssText = 'position:fixed;left:0;top:0;width:0;height:0;visibility:hidden;pointer-events:none;padding:env(safe-area-inset-top,0px) env(safe-area-inset-right,0px) env(safe-area-inset-bottom,0px) env(safe-area-inset-left,0px)';
    document.body.append(probe);
  }
  const s = getComputedStyle(probe);
  return { top: parseFloat(s.paddingTop) || 0, right: parseFloat(s.paddingRight) || 0, bottom: parseFloat(s.paddingBottom) || 0, left: parseFloat(s.paddingLeft) || 0 };
}

/** CSS pixels at the top covered by the 🏠 🗣️ 🎵 / ⏸ ⚙ buttons (and, on narrow screens, the HUD row under them). */
export function topClear(w = innerWidth) { return (w <= 620 ? 116 : 66) + insets().top; }
/** CSS pixels at the left covered by the 🏠 🗣️ 🎵 buttons. */
export function leftClear() { return 190 + insets().left; }

/** Phones only: full screen (hides the address bar) and, for wide games, lie the screen down where the browser allows it. */
export async function goFullscreen({ landscape = false } = {}) {
  if (!isPhone()) return;
  const el = document.documentElement;
  try { if (!document.fullscreenElement && el.requestFullscreen) await el.requestFullscreen({ navigationUI: 'hide' }); } catch { /* iPhone Safari or refused */ }
  if (landscape) try { await screen.orientation?.lock?.('landscape'); } catch { /* not allowed here */ }
}

const TXT = {
  pt: { turn: 'Vire o celular de lado para jogar.', anyway: 'Jogar assim mesmo' },
  en: { turn: 'Turn the phone sideways to play.', anyway: 'Play like this anyway' }
};
const OK_KEY = 'jogos.rotateOk';

/**
 * Shows "turn the phone" over the game while a phone stands up and the game is being played.
 * playing() says whether a game is running (menu cards excluded); onShow() runs when the hint
 * appears (games pause there). "Play like this anyway" hides it for the rest of the visit.
 */
export function rotateHint({ lang = () => 'pt', playing = () => true, onShow } = {}) {
  const el = document.createElement('div');
  el.className = 'rotate'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true');
  el.innerHTML = '<div><span class="ph" aria-hidden="true">📱</span><p></p><button type="button"></button></div>';
  document.body.append(el);
  let dismissed = false;
  try { dismissed = sessionStorage.getItem(OK_KEY) === '1'; } catch { /* private mode */ }
  const portrait = matchMedia('(orientation: portrait)');
  const check = () => {
    const t = TXT[lang()] || TXT.pt;
    el.querySelector('p').textContent = t.turn; el.querySelector('button').textContent = t.anyway;
    const on = !dismissed && isPhone() && portrait.matches && playing();
    if (on && !el.classList.contains('show')) onShow?.();
    el.classList.toggle('show', on);
  };
  el.querySelector('button').addEventListener('click', () => {
    dismissed = true;
    try { sessionStorage.setItem(OK_KEY, '1'); } catch { /* private mode */ }
    check();
  });
  portrait.addEventListener?.('change', check);
  addEventListener('resize', check);
  check();
  return { check, get visible() { return el.classList.contains('show'); } };
}
