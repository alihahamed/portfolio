// The flip-dot wave the theme switch sends across the page (see the dock, and `.turn` in globals.css, which moves it
// across everything else). The pictures that keep moving, the sky and the desk, draw it themselves, dot by dot, so
// they don't stop while it crosses them; this is where it is and what it does to a dot, the same as the CSS.
export const WAVE = 1000 // ms it takes to cross the screen: `.turn`'s animation lasts as long

// The wave's own animation (`.turn`'s), whose clock the pictures read, so they keep exactly in step with the rest of
// the page. It's looked for from the moment the theme flips until it turns up (the browser makes it a frame or so
// later); until then the old theme shows everywhere. A browser that doesn't list it (Safari may not) gets a clock
// started at the flip instead, a little behind the real wave but close.
let on = false
let running: Animation | null = null
let since = 0
export const wave = {
  start: () => {
    on = true
    running = null
    since = performance.now()
  },
  done: () => {
    on = false
    running = null
  },
}

// Where the middle of the wave is along the screen's diagonal (top left to bottom right), in px, now: before it
// sets off it's off the top left corner; NaN when there's no wave. It eases in and out (smoothstep, which `.turn`'s
// `linear()` easing traces), from 64px before the corner to 64px past the far one.
export function front() {
  if (!on) return NaN
  running ??= document.getAnimations().find((a) => (a as CSSAnimation).animationName === 'flip') ?? null
  const late = performance.now() - since
  if (!running && late < 100) return -Infinity
  const t = (running ? Number(running.currentTime ?? 0) : late) / WAVE
  return t >= 1 ? NaN : -64 + t * t * (3 - 2 * t) * (along() + 128)
}
const along = () => (innerWidth + innerHeight) / Math.SQRT2 // the length of the diagonal it crosses

// How long, in ms, the wave takes to reach a point on the screen: for the parts that just swap themes when it gets to
// them (the dock and the desk's labels). Smoothstep turned around.
export function reach(x: number, y: number) {
  const e = Math.min(1, Math.max(0, ((x + y) / Math.SQRT2 + 64) / (along() + 128)))
  return WAVE * (0.5 - Math.sin(Math.asin(1 - 2 * e) / 3))
}

// How a dot whose middle is at (x, y) on the screen shows, with the wave's middle at `f`: in the old theme (1, or a
// third of it while it's turned to a sliver), not at all, edge on (0), or in the new (-1, or a third).
export function face(f: number, x: number, y: number) {
  const d = (x + y) / Math.SQRT2 - f
  return d > 24 ? 1 : d > 8 ? 1 / 3 : d > -8 ? 0 : d > -24 ? -1 / 3 : -1
}
