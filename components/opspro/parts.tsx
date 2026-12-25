// What the OpsPro screens share: the day they all tell the time of, and their icons.
export type State = 'before' | 'on' | 'break' | 'done' | 'off'

// the day, in minutes since midnight: a ten hour shift with its one half hour break
export const DAY = { from: 9 * 60, start: 10 * 60, in: 602, breakFrom: 846, breakTo: 876, end: 20 * 60, to: 21 * 60 }
export const stateAt = (t: number): State =>
  t < DAY.in ? 'before' : t >= DAY.end ? 'done' : t >= DAY.breakFrom && t < DAY.breakTo ? 'break' : 'on'

// Runs the clock from one time to another, showing every minute on the way. Gives back what stops it.
export const glide = (from: number, to: number, show: (t: number) => void) => {
  let frame = 0
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) show(to)
  else {
    const began = performance.now()
    const step = (now: number) => {
      const p = Math.min(1, Math.max(0, now - began) / 900) // a frame's time can be just before the press
      show(Math.round(from + (to - from) * (1 - (1 - p) ** 3)))
      if (p < 1) frame = requestAnimationFrame(step)
    }
    frame = requestAnimationFrame(step)
  }
  return () => cancelAnimationFrame(frame)
}

export const clock = (t: number) => {
  const h = Math.floor(t / 60)
  return `${h % 12 || 12}:${String(Math.floor(t % 60)).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`
}
const PATHS = {
  face: 'M4 8V6a2 2 0 0 1 2-2h2M4 16v2a2 2 0 0 0 2 2h2M16 4h2a2 2 0 0 1 2 2v2M16 20h2a2 2 0 0 0 2-2v-2M9 10h.01M15 10h.01M9.5 15a3.5 3.5 0 0 0 5 0',
  tea: 'M8 3a2.4 2.4 0 0 0-1 2a2.4 2.4 0 0 0 1 2M12 3a2.4 2.4 0 0 0-1 2a2.4 2.4 0 0 0 1 2M3 10h14v5a6 6 0 0 1-6 6H9a6 6 0 0 1-6-6zM16.75 16.73a3 3 0 1 0 .25-5.56',
  pin: 'M12 21.5s-6.5-5.4-6.5-10.5a6.5 6.5 0 0 1 13 0c0 5.1-6.5 10.5-6.5 10.5zM12 8a2.5 2.5 0 1 0 0 5 2.500 2.500 0 0 0 0-5z',
  clock: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 7v5.2l3.2 2',
  person: 'M12 4.5a3.5 3.5 0 1 0 0 7 3.500 3.500 0 0 0 0-7zM5 20.5a7 7 0 0 1 14 0',
  moon: 'M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.500z',
  home: 'M3.5 10.8L12 3.500l8.500 7.300M5.500 9.600V20h13V9.600M9.800 20v-5.400h4.400V20',
  calendar: 'M5 5h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2zM16 2.500v4M8 2.500v4M3 10.500h18',
  bell: 'M10 5a2 2 0 1 1 4 0a7 7 0 0 1 4 6v3a4 4 0 0 0 2 3H4a4 4 0 0 0 2-3v-3a7 7 0 0 1 4-6M9 17v1a3 3 0 0 0 6 0v-1',
}
export const Icon = ({ name, size = 22, width = 2 }: { name: keyof typeof PATHS; size?: number; width?: number }) => (
  <svg
    viewBox="0 0 24 24"
    width={size}
    height={size}
    fill="none"
    stroke="currentColor"
    strokeWidth={width}
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    className="shrink-0"
  >
    <path d={PATHS[name]} />
  </svg>
)
