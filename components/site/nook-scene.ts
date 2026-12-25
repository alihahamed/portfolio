// The picture beside the facts in "about & now" (Nook.tsx): a corner to read in, 62 dots by 53. An old green armchair with
// a throw over one arm and a book left face down on the other, a small table with chai on it, a lamp bending over both,
// a drawing of an easing curve on the wall, and slippers on the rug. `nook` returns it as a grid of dots, row by row, each
// `[red, green, blue, alpha]` or nothing. By day it's lit evenly from the upper right, like the desk (desk-scene.ts). At
// night the lamp is the only light: a warm pool under its shade, that things are taken out of the dark by.
export const COLS = 62
export const ROWS = 53
type RGB = [number, number, number]
type Dot = [number, number, number, number] | null
const hex = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)) as RGB
const mix = (a: RGB, b: RGB, k: number) => a.map((v, i) => v + (b[i] - v) * k) as RGB
const ramp = (...colours: string[]) => colours.map(hex)
const clamp = (v: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v))
const ell = (x: number, y: number, cx: number, cy: number, rx: number, ry: number) =>
  ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2
const GREEN = ramp('#183432', '#23504c', '#2f6862', '#417f77', '#5b998d', '#7fb8a6', '#a9d4c2')
const CREAM = ramp('#a89a80', '#c9bb9d', '#e5dabf', '#f7f0de')
const RUST = ramp('#7c3524', '#a84b32', '#cb6644', '#e58a62')
const MUSTARD = ramp('#8f6420', '#b98530', '#dba645', '#f0c870')
const WOOD = ramp('#4a2d18', '#6d4425', '#905e35', '#b57f4b', '#d6a56d')
const STEEL = ramp('#3c3f48', '#646873', '#979ba6', '#cfd2da')
const RUG = ramp('#6d2a2b', '#94393a', '#b75350', '#d98a6a')
const INK = hex('#2b4acb')

const BULB = [37, 13] // the middle of the lamp's light

// How it stands at one moment: how far the lamp is on, how much of the curve in the picture is drawn, both 0 to 1, whether
// the lamp's cord is being pulled, and the time in seconds, which only the steam goes by.
export type Moment = { night: boolean; lamp: number; curve: number; pulled: boolean; t: number }

export function nook({ night, lamp, curve, pulled, t }: Moment): Dot[] {
  const g: (RGB | null)[] = new Array(COLS * ROWS).fill(null)
  const lit = new Uint8Array(COLS * ROWS) // a light of its own, which the dark leaves alone
  const put = (x: number, y: number, c: RGB, glows = 0) => {
    x = Math.round(x)
    y = Math.round(y)
    if (x < 0 || y < 0 || x >= COLS || y >= ROWS) return
    g[y * COLS + x] = c
    lit[y * COLS + x] = glows
  }
  // the step of a ramp nearest to this place on it, 0 to 1
  const tone = (colours: RGB[], k: number) => colours[Math.round(clamp(k) * (colours.length - 1))]
  const rect = (x0: number, y0: number, x1: number, y1: number, c: RGB | ((x: number, y: number) => RGB | null)) => {
    for (let y = y0; y <= y1; y++)
      for (let x = x0; x <= x1; x++) {
        const dot = typeof c === 'function' ? c(x, y) : c
        if (dot) put(x, y, dot)
      }
  }
  const art = (x0: number, y0: number, rows: string[], inks: Record<string, RGB>) =>
    rows.forEach((row, j) => [...row].forEach((ch, i) => inks[ch] && put(x0 + i, y0 + j, inks[ch])))

  // the picture on the wall: an easing curve in blue pen, with its handles, in a wooden frame
  rect(4, 1, 19, 12, (x, y) => (x === 4 || y === 12 ? WOOD[1] : x === 19 || y === 1 ? WOOD[4] : WOOD[2]))
  rect(5, 2, 18, 11, CREAM[3])
  rect(5, 2, 18, 2, CREAM[2])
  for (let i = 0; i <= 40 * curve; i++) {
    const u = i / 40
    put(
      7 + 9 * (3 * (1 - u) * u * u * 0.35 + 3 * (1 - u) ** 2 * u * 0.65 + u ** 3),
      10 - 7 * (3 * (1 - u) * u * u + u ** 3),
      INK,
    )
  }
  for (const [x, y] of [
    [9, 10],
    [11, 10],
    [14, 3],
    [12, 3],
  ])
    put(x, y, mix(INK, CREAM[3], 0.6))

  // the rug, lying flat: a border, a broken stripe down the middle and a fringe at each end
  for (let y = 47; y <= 52; y++) {
    const out = Math.round((y - 47) * 0.8)
    for (let x = 6 - out; x <= 55 + out; x++) {
      const end = Math.min(x - 6 + out, 55 + out - x)
      if (end === 0) {
        if (y % 2) put(x, y, CREAM[1])
        continue
      }
      const border = y === 47 || y === 52 || end < 3
      put(x, y, border ? RUG[0] : y === 48 || y === 51 ? RUG[1] : (x + (y - 49) * 3) % 6 < 2 ? RUG[3] : RUG[2])
    }
  }
  // what stands on it, darkest right under the chair
  rect(6, 47, 40, 50, (x, y) => (ell(x, y, 23, 48, 18, 2.6) < 1 ? mix(g[y * COLS + x]!, [30, 14, 18], 0.55) : null))
  rect(43, 48, 57, 50, (x, y) => (ell(x, y, 50, 49, 7, 1.6) < 1 ? mix(g[y * COLS + x]!, [30, 14, 18], 0.4) : null))

  // the lamp: a round base, a pole behind the table, and an arm bending over the chair
  rect(53, 46, 61, 48, (x, y) => (ell(x, y, 57, 47, 4.6, 1.5) < 1 ? STEEL[y === 46 ? 3 : y === 47 ? 1 : 0] : null))
  for (let y = 9; y < 47; y++) {
    put(57, y, STEEL[1])
    put(58, y, STEEL[3])
  }
  for (let i = 0; i <= 120; i++) {
    const a = (i / 120) * Math.PI
    const [ax, ay] = [47.5 + Math.cos(a) * 10, 9 - Math.sin(a) * 8]
    put(ax, ay + 1, STEEL[1])
    if (i < 118) put(ax + (i < 60 ? 0.6 : 0), ay, STEEL[3])
  }
  put(37, 5, STEEL[1])

  // the chair. Its legs first, turned, with brass at the feet
  for (const x of [10, 34]) {
    rect(x, 44, x + 2, 48, (px, y) =>
      y > 46 && px === (x === 10 ? x : x + 2) ? null : tone(WOOD, 0.35 + (px - x) * 0.25),
    )
    rect(x + (x === 10 ? 1 : 0), 48, x + (x === 10 ? 2 : 1), 48, MUSTARD[2])
  }
  // its back: rounded at the top, piped round the edge, buttoned in two rows, and darker down in the seat
  const half = (y: number) => Math.min(13, 8 + Math.sqrt(Math.max(0, (y - 14.5) * 5.5)))
  for (let y = 15; y <= 34; y++)
    for (let x = 9; x <= 38; x++) {
      const u = (x - 23.5) / half(y)
      if (Math.abs(u) > 1) continue
      const rim = y === 15 || Math.abs(u) > 0.94
      put(
        x,
        y,
        rim
          ? GREEN[u > -0.4 ? 5 : 3]
          : y > 30
            ? GREEN[1]
            : u > 0.55 && y < 27
              ? GREEN[4]
              : u < -0.6
                ? GREEN[2]
                : GREEN[3],
      )
    }
  for (const [y, xs] of [
    [20, [16, 21, 26, 31]],
    [26, [18.5, 23.5, 28.5]],
  ] as [number, number[]][])
    for (const x of xs) {
      put(x, y, GREEN[0])
      put(x, y + 1, GREEN[1])
      put(x - 1, y + 1, GREEN[2])
      put(x + 1, y + 1, GREEN[2])
    }
  // the front under the seat, then the cushion on it, its top catching the light
  rect(12, 40, 35, 44, (x, y) => (y === 40 ? GREEN[0] : y === 44 ? GREEN[0] : GREEN[2]))
  rect(14, 33, 33, 39, (x, y) =>
    y === 39 && (x === 14 || x === 33)
      ? GREEN[0]
      : y === 33
        ? GREEN[6]
        : y < 36
          ? GREEN[5]
          : y === 36
            ? GREEN[6]
            : y === 39
              ? GREEN[2]
              : GREEN[4],
  )
  // the arms: a roll along the top, and a panel on the front of each with piping round it
  for (const [x0, x1, side] of [
    [7, 13, 0],
    [34, 40, 1],
  ])
    for (let y = 26; y <= 45; y++)
      for (let x = x0; x <= x1; x++) {
        const roll = ell(x, y, (x0 + x1) / 2, 29.5, 3.7, 3.7)
        if (y < 30 && roll > 1) continue
        const edge = x === x0 || x === x1 || (y < 30 && roll > 0.62)
        const c = y === 45 ? 0 : edge ? (x === x0 && y > 28 ? 1 : side ? 6 : 5) : roll < 0.12 ? 1 : 3 + side
        put(x, y, GREEN[c])
      }
  // a cushion against the back, striped, plumped out at the sides and pinched at the corners
  for (let y = 23; y <= 33; y++)
    for (let x = 22; x <= 33; x++) {
      const [u, v] = [(x - 27.5) / 5.5, (y - 28) / 5]
      if (
        Math.abs(u) > 1 ||
        Math.abs(v) > 1 ||
        (Math.abs(u) > 0.95 && Math.abs(v) < 0.3 ? false : Math.abs(u * v) > 0.88)
      )
        continue
      put(
        x,
        y,
        v > 0.9
          ? MUSTARD[0]
          : [24, 28, 32].includes(x + (y > 28 ? 0 : 0))
            ? CREAM[3]
            : u > 0.5
              ? MUSTARD[3]
              : u < -0.7
                ? MUSTARD[1]
                : MUSTARD[2],
      )
    }

  // a throw, over the left arm and down the outside of it, striped, with a fringe
  for (let y = 25; y <= 41; y++)
    for (let x = 5; x <= 13; x++) {
      const across = x - 5
      const top = ell(x, y, 9.8, 29.2, 4.8, 4.4)
      if (y < 29 ? top > 1 : x > 12 || (y > 38 && x > 11)) continue
      const fold = Math.sin(across * 1.35 + y * 0.08) * 0.16
      if (y >= 40) {
        if (x % 2) put(x, y, CREAM[1])
        continue
      }
      const stripe = [30, 31, 35, 38].includes(y)
      put(x, y, tone(stripe ? RUST : CREAM, (stripe ? 0.55 : 0.8) + fold - (across < 1 ? 0.3 : 0)))
    }

  // a book, left face down on the other arm to keep the place
  art(32, 23, ['....rRR....', '..rrrRRRR..', 'rrrppppRRRR'], { r: RUST[1], R: RUST[2], p: CREAM[3] })

  // the table: a round top, a thin stem and three feet. On it a glass of chai and three books
  for (let y = 38; y <= 47; y++) {
    put(49, y, WOOD[1])
    put(50, y, WOOD[3])
  }
  for (let i = 0; i < 5; i++) {
    put(48 - i, 46 + i * 0.7, WOOD[1])
    put(51 + i, 46 + i * 0.7, WOOD[3])
  }
  rect(42, 35, 57, 38, (x, y) => {
    const e = ell(x, y, 49.5, 36, 7.9, 1.9)
    return e < 1 ? (y <= 36 ? tone(WOOD, 0.72 + (x - 49) * 0.03) : WOOD[1]) : null
  })
  art(43, 30, ['w...w', 'wtttw', 'wtTtw', '.tTt.', '.www.'], {
    w: hex('#dfe6ea'),
    t: hex('#b0652a'),
    T: hex('#d98a48'),
  })
  rect(49, 34, 56, 34, (x) => (x === 56 ? CREAM[2] : hex('#8b3a44')))
  rect(50, 33, 56, 33, (x) => (x === 50 ? CREAM[2] : hex('#51608a')))
  rect(50, 32, 55, 32, (x) => (x === 55 ? CREAM[2] : hex('#d8a94a')))

  // steam off the chai, three wisps of it, thinning as they rise
  const steam: [number, number, number][] = [0, 1, 2].map((i) => {
    const p = (t * 0.16 + i / 3) % 1
    return [Math.round(45 + Math.sin(p * 5 + i * 2) * 1.2), Math.round(28 - p * 8), Math.sin(p * Math.PI) * 0.55]
  })

  // slippers, kicked off on the rug, one ahead of the other
  art(15, 48, ['.CCCC.......', 'CccccC.CCCC.', '.CkkC.CccccC', '.......CkkC.'], {
    C: CREAM[2],
    c: CREAM[3],
    k: hex('#3a2320'),
  })

  // the lamp's shade, last, since it hangs in front, and the cord that switches it
  for (let r = 0; r < 7; r++)
    for (let x = -3 - Math.round(r * 0.75); x <= 3 + Math.round(r * 0.75); x++) {
      const off = tone(CREAM, 0.55 + x * 0.06 - (r === 0 || r === 6 ? 0.34 : 0))
      const on = mix([255, 214, 140], [255, 240, 196], clamp(r / 6 + (Math.abs(x) < 3 ? 0.2 : -0.1)))
      put(37 + x, 6 + r, mix(off, on, lamp), lamp > 0.5 ? 1 : 0)
    }
  if (lamp > 0.5) for (let x = -5; x <= 5; x++) put(37 + x, 13, [255, 248, 220], 1)
  const end = pulled ? 18 : 16
  for (let y = 13; y < end; y++) put(41, y, STEEL[2])
  put(41, end, MUSTARD[3])

  return g.map((c, i) => {
    const [x, y] = [i % COLS, Math.floor(i / COLS)]
    const wisp = steam.find(([sx, sy]) => sx === x && sy === y)
    if (lit[i]) return c && [...c, 255]
    const [dx, dy] = [x - BULB[0], y - BULB[1]]
    // the light: straight down out of the shade in a widening pool, and a little up out of its top
    const down = dy >= 0 ? Math.exp(-((dx / (9 + dy * 0.62)) ** 2) - (dy / 33) ** 2) : 0
    const upward = Math.exp(-((dx / 9) ** 2) - ((y - 4) / 5) ** 2) * 0.35
    const near = Math.exp(-((dx / 26) ** 2) - ((dy - 8) / 24) ** 2) * 0.25
    const k = clamp(Math.max(down, upward) + near) * lamp
    if (wisp && !c) return night ? [236, 222, 200, wisp[2] * (110 + 110 * k)] : [150, 140, 130, wisp[2] * 150]
    if (!night) {
      // by day the lamp only warms what's right under it
      if (!c)
        return k > 0.05 ? [255, 214, 140, 46 * k * clamp(Math.min(x, COLS - 1 - x) / 9) * clamp((ROWS - y) / 5)] : null
      return [...mix(c, [255, 226, 170], 0.16 * k), 255] as Dot
    }
    if (!c) {
      // on the wall it's only a glow, fading out before it reaches an edge
      const a = 58 * k * clamp(Math.min(x, COLS - 1 - x) / 9) * clamp((ROWS - y) / 5)
      return a > 2.5 ? [255, 190, 110, a] : null
    }
    return [c[0] * (0.27 + 0.74 * k), c[1] * (0.29 + 0.6 * k), c[2] * (0.38 + 0.36 * k), 255]
  }) as Dot[]
}
