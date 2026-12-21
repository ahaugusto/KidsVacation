export const TAU = Math.PI * 2;
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const lerp = (a, b, k) => a + (b - a) * k;
/** Moves `v` toward 0 by `step`, never past it (for decaying timers and effects). */
export const decay = (v, step) => Math.max(0, (v || 0) - step);
/** Frame-rate independent smoothing factor for exponential follow. */
export const follow = (dt, rate) => 1 - Math.exp(-dt * rate);
