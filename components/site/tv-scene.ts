// What's under "off the clock" (TV.tsx): an old television standing on the line at the end of the section, rabbit ears
// up, with a games console beside it whose controller hangs over the line by its lead. In the page's dots, COLS by ROWS
// of them; the line is LINE rows down. It draws one moment of it into an image, a pixel to a dot.

export const COLS = 60
export const LINE = 40
export const ROWS = LINE + 9
export const CHANNELS = 5 // and after the last, off

type RGB = [number, number, number]
const mix = (a: RGB, b: RGB, k: number): RGB => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]
const hash = (a: number, b: number) => {
  const n = Math.sin(a * 127.1 + b * 311.7) * 43758.5453
  return n - Math.floor(n)
}
const inside = (v: number, lo: number, hi: number) => v >= lo && v <= hi
const round = (x: number, y: number, cx: number, cy: number, r: number) => (x - cx) ** 2 + (y - cy) ** 2 <= r * r

// The screen: 24 dots by 17, its top left dot at (SX, SY). Its corners are cut to the bulge of the glass.
const SX = 5
const SY = 16
const SW = 24
const SH = 17
const glass = (x: number, y: number) => {
  const dx = Math.min(x, SW - 1 - x)
  const dy = Math.min(y, SH - 1 - y)
  return dx >= 0 && dy >= 0 && dx + dy >= 2
}

// What's on: what Ali's into, a channel each. What a dot of the screen shows, at a time in seconds.
const ease = (x1: number, y1: number, x2: number, y2: number, u: number): [number, number] => {
  const at = (a: number, b: number) => 3 * (1 - u) ** 2 * u * a + 3 * (1 - u) * u * u * b + u ** 3
  return [at(x1, x2), at(y1, y2)]
}
// the code's lines: how far in each starts, and its words, as how long and which colour
const CODE: [number, [number, number][]][] = [
  [0, [[3, 0], [5, 1], [2, 4]]],
  [2, [[4, 2], [1, 4], [6, 3]]],
  [2, [[2, 0], [7, 4], [3, 1]]],
  [4, [[5, 3], [4, 2]]],
  [4, [[3, 1], [3, 4], [4, 2]]],
  [2, [[6, 0], [2, 4]]],
  [0, [[1, 4]]],
]
const WORDS: RGB[] = [[240, 120, 168], [110, 190, 255], [255, 206, 110], [132, 220, 140], [176, 182, 208]]

function picture(channel: number, x: number, y: number, t: number): RGB {
  if (channel === 0) {
    // games: an old racing game, a red car on a winding road into the sunset
    const bend = Math.sin(t * 0.55) * 5
    if (y < 7) {
      if (round(x, y, 12 - bend * 0.3, 5.5, 3.3)) return [255, 244, 176]
      if (y >= 6 - Math.round(1.4 * Math.sin((x + bend * 0.5) * 0.55) ** 2)) return [128, 70, 138]
      return mix([252, 104, 118], [255, 196, 112], y / 6)
    }
    const near = y - 6 // rows below the horizon: the lower, the nearer
    const mid = 11.5 + bend * ((16 - y) / 10) ** 2
    const half = 0.6 + near * 0.95
    const stripe = Math.floor(26 / near + t * 7) % 2
    const car = x - Math.round(11.5 + Math.sin(t * 0.8) * 2.5)
    if (y === 12 && Math.abs(car) <= 1) return [96, 168, 214]
    if (y === 13 && Math.abs(car) <= 2) return Math.abs(car) < 2 ? [60, 104, 150] : [214, 48, 48]
    if (y === 14 && Math.abs(car) <= 3) return Math.abs(car) === 3 ? [255, 226, 120] : [236, 62, 58]
    if (y === 15 && Math.abs(car) <= 3) return Math.abs(car) >= 2 ? [26, 24, 32] : [176, 36, 42]
    const out = Math.abs(x - mid)
    if (out < 0.5 && stripe) return [244, 238, 222]
    if (out <= half) return out > half - 1 ? (stripe ? [244, 238, 222] : [222, 66, 60]) : [86, 84, 102]
    return stripe ? [86, 178, 96] : [104, 198, 108]
  }
  if (channel === 1) {
    // a detective show: a man in a hat and a long coat by a street lamp, smoking, in the rain
    let c: RGB = mix([62, 78, 138], [138, 146, 190], y / 12)
    const roof = [10, 10, 10, 9, 9, 9, 11, 11, 11, 11, 11, 11, 11, 9, 9, 8, 8, 8, 10, 10, 10, 10, 9, 9][x]
    if (y >= roof) c = hash(x, y) > 0.84 && y % 2 ? [250, 208, 120] : [62, 72, 118]
    if (y >= 14) c = y === 14 ? [118, 126, 168] : [86, 94, 138] // the wet street
    const lit = Math.abs(x - 19) <= 0.6 + (y - 3) * 0.28
    if (y >= 4 && lit) c = mix(c, [255, 222, 140], y >= 14 ? 0.7 : 0.55 - y * 0.025) // the lamp's light and its pool on the street
    if (x === 22 && y >= 2 && y < 15) c = [18, 20, 34] // its post and arm
    if (y === 2 && x >= 18 && x <= 22) c = [18, 20, 34]
    if (y === 3 && x >= 18 && x <= 20) c = [255, 246, 208]
    if (!((x * 5 + y * 2 + Math.floor(hash(x, 1) * 23) + 23000 - Math.floor(t * 30)) % 23)) c = mix(c, [226, 234, 255], 0.55) // rain
    // him, a part at a time: each has a lit side, its right, where the lamp is
    const part = (x0: number, x1: number, ink: RGB, rim: RGB) => inside(x, x0, x1) && (c = x >= x1 ? rim : x === x0 ? mix(ink, [20, 20, 40], 0.35) : ink)
    const HAT: RGB = [66, 50, 48]
    const CLOTH: RGB = [164, 126, 80]
    const LIT: RGB = [236, 200, 138]
    if (y === 1 || y === 2) part(7, 11, HAT, [128, 96, 78])
    if (y === 3) part(7, 11, [150, 62, 54], [200, 96, 76]) // the band
    if (y === 4) part(4, 14, HAT, [128, 96, 78]) // the brim
    if (y === 5) part(7, 11, [128, 88, 72], [206, 152, 116]) // his face, in its shadow
    if (y === 6) part(7, 11, [196, 142, 110], [244, 196, 152])
    if (y === 7) part(8, 10, [176, 124, 96], [226, 176, 134])
    if (y === 8) part(6, 12, CLOTH, LIT)
    if (y >= 9) part(y < 11 ? 5 : 4, y < 11 ? 13 : 14, CLOTH, LIT)
    if (inside(y, 8, 10) && Math.abs(x - 9) <= 10 - y) c = y === 8 ? [238, 234, 226] : [60, 54, 66] // his collar and tie
    if (y > 10 && x === 9) c = [118, 90, 58]
    if (y === 13 && inside(x, 4, 14)) c = x === 9 ? [226, 188, 96] : [96, 72, 48] // his belt
    if (y === 6 && x === 12) c = [226, 222, 214]
    if (y === 6 && x === 13) c = Math.sin(t * 1.6) > 0 ? [255, 130, 50] : [170, 70, 44] // the end of his cigarette, and its smoke
    if (inside(y, 0, 5) && x === 13 + Math.round(Math.sin(t * 2 + y * 0.9) * 0.9) && Math.abs(y - 4) > 0) c = mix(c, [226, 230, 240], 0.4)
    return c
  }
  if (channel === 2) {
    // design: someone fussing over an easing curve, and the dot that moves by it
    const y1 = 1 + 0.18 * Math.sin(t * 0.9)
    const at = ([u, v]: [number, number]): [number, number] => [3 + Math.round(u * 17), 11 - Math.round(v * 7)]
    const is = ([a, b]: [number, number]) => a === x && b === y
    const p = Math.min(1, (t % 2.2) / 1.4)
    let u = 0
    while (u < 1 && ease(0.22, y1, 0.36, 1, u)[0] < p) u += 0.02
    const [, gone] = ease(0.22, y1, 0.36, 1, u)
    if (y >= 13 && y <= 14 && Math.abs(x - (4 + gone * 15) + 0.5) < 1) return [255, 150, 70]
    if (is(at([0.22, y1])) || is(at([0.36, 1]))) return [255, 132, 190]
    if (is(at([0, 0])) || is(at([1, 1]))) return [255, 255, 255]
    for (let k = 0; k <= 1; k += 0.02) if (is(at(ease(0.22, y1, 0.36, 1, k)))) return [150, 214, 255]
    for (let k = 0; k <= 1; k += 0.1) if (is(at([0.22 * k, y1 * k])) || is(at([1 - 0.64 * k, 1]))) return [176, 96, 158]
    return (x % 4 === 3 && y % 4 === 3) || y === 12 ? [92, 82, 158] : [62, 52, 120]
  }
  if (channel === 3) {
    // code: an editor, typing itself out
    let left = Math.floor(t * 11) % 130 // how much has been typed
    const row = (y - 2) / 2
    if (x < 2) return Number.isInteger(row) && row >= 0 && row < 7 && x === 1 ? [84, 92, 132] : [34, 38, 64]
    for (let n = 0; n < CODE.length; n++) {
      const [indent, words] = CODE[n]
      let from = 3 + indent
      for (const [long, ink] of words) {
        if (row === n && x >= from && x < from + Math.min(long, left)) return WORDS[ink]
        if (left > 0 && left <= long && row === n && x === from + left && t % 0.6 < 0.4) return [255, 255, 255] // the cursor
        left -= long
        from += long + 1
      }
    }
    return [40, 44, 74]
  }
  // chai: a glass of it being poured, from high up, and steaming
  const turn = t % 7
  const full = Math.min(1, turn / 2.6)
  const side = y >= 5 && y <= 14 ? 4.6 - (y - 5) * 0.14 : 0 // half the glass's width
  const off = Math.abs(x - 11.5)
  const top = 13 - Math.round(full * 7)
  if (y === 15 && off < 6.5) return [246, 238, 222]
  if (y >= 15) return [126, 70, 48]
  if (off < side) {
    if (off > side - 1) return y === 5 ? [255, 255, 255] : [246, 226, 196]
    if (y === 14) return [236, 214, 184]
    if (turn < 2.6 && x === 11 && y < top) return [190, 112, 56]
    if (y === top) return [244, 206, 150]
    if (y > top) return x % 2 ? [140, 70, 34] : [160, 86, 42]
    return [250, 214, 160]
  }
  if (turn < 2.7 && x === 11) return [190, 112, 56]
  if (turn >= 2.6 && y < 4 && [10, 13].some((sx, n) => x === sx + Math.round(Math.sin(t * 2 + y + n * 2) * 0.8) && (y + n * 2 + Math.floor(t * 4)) % 3)) return [255, 222, 170] // steam
  return mix([250, 178, 84], [238, 138, 76], y / 14)
}

// Draws it. `power` is how far on the set is, 0 to 1 (as it goes off the picture folds to a line and then a point), and
// `fuzz` whether it's between channels, all snow. By day `gaps` gets the colour
// between the dots, for a second image under the first, and it's the desk's (desk-scene.ts): between every dot, whatever
// it's part of, the same pale wall, with a third of the dot's own colour, so the set is made of separate dots but the
// white page doesn't wash it out. At night it's left empty, for the dark page.
export function tv(to: Uint8ClampedArray, gaps: Uint8ClampedArray, night: boolean, channel: number, power: number, fuzz: boolean, t: number) {
  to.fill(0)
  gaps.fill(0)
  const put = (x: number, y: number, c: RGB, a = 255) => {
    x = Math.round(x)
    y = Math.round(y)
    if (x >= 0 && y >= 0 && x < COLS && y < ROWS) {
      to.set([c[0], c[1], c[2], a], (y * COLS + x) * 4)
      if (!night) gaps.set([...mix(c, [250, 240, 220], 0.65), a], (y * COLS + x) * 4)
    }
  }
  const paint = (x: number, y: number, c: RGB) => put(x, y, night ? [c[0] * 0.5, c[1] * 0.5, c[2] * 0.58] : c) // in the room's light
  const line = (x0: number, y0: number, x1: number, y1: number, c: RGB) => {
    const n = Math.max(1, Math.abs(x1 - x0), Math.abs(y1 - y0))
    for (let i = 0; i <= n; i++) paint(x0 + ((x1 - x0) * i) / n, y0 + ((y1 - y0) * i) / n, c)
  }
  const on = channel < CHANNELS
  // the ears: two thin rods out of a dome on top of the set, with a bright tip
  line(19, 9, 11, 1, [150, 154, 162])
  line(22, 9, 31, 0, [150, 154, 162])
  for (const [x, y] of [[11, 1], [10, 0], [31, 0], [32, 0]]) paint(x, y, [206, 208, 214])
  for (let x = 18; x <= 23; x++) paint(x, 9, [70, 70, 78])
  for (let x = 17; x <= 24; x++) paint(x, 10, x < 20 ? [92, 92, 102] : [48, 48, 56])

  // the cabinet: walnut, lighter along its top, darker down its right side and along the bottom, with a grain
  for (let y = 11; y <= 36; y++)
    for (let x = 0; x <= 41; x++) {
      if ((x === 0 || x === 41) && (y === 11 || y === 36)) continue
      const grain = hash(y * 3 + Math.floor(Math.sin(x * 0.3 + y) * 1.2), Math.floor((x + hash(y, 2) * 9) / 8))
      let c: RGB = mix([146, 92, 52], [174, 116, 68], grain)
      if (hash(Math.floor(x / 5) + 3, y * 7) > 0.86) c = [124, 76, 42]
      if (y === 11) c = [214, 156, 100]
      else if (y === 12) c = [192, 132, 80]
      else if (y >= 35 || x >= 41) c = [96, 58, 34]
      else if (x === 0) c = [188, 128, 78]
      paint(x, y, c)
    }
  // the legs: two pegs splayed out, with brass tips
  for (let k = 0; k < 3; k++)
    for (const [x, way] of [[6, -1], [35, 1]]) for (let i = 0; i < 2; i++) paint(x + i + Math.round(k * 0.7) * way, 37 + k, k === 2 ? [206, 168, 88] : [82, 50, 30])

  // the surround of the screen: dark plastic, caught by the light along its top and left
  for (let y = SY - 2; y <= SY + SH + 1; y++)
    for (let x = SX - 2; x <= SX + SW + 1; x++) {
      const dx = Math.min(x - SX + 2, SX + SW + 1 - x)
      const dy = Math.min(y - SY + 2, SY + SH + 1 - y)
      if (dx + dy === 0) continue
      paint(x, y, dx === 0 || dy === 0 ? (y === SY - 2 || x === SX - 2 ? [104, 102, 108] : [40, 38, 42]) : [58, 56, 62])
    }

  // the panel beside it: brushed metal with two dials, a light and a speaker
  for (let y = SY - 2; y <= SY + SH + 1; y++) for (let x = 32; x <= 39; x++) paint(x, y, y === SY - 2 ? [226, 224, 216] : x === 39 ? [140, 138, 132] : y % 2 ? [190, 188, 180] : [198, 196, 188])
  for (const [cy, turn] of [[17.5, channel * 1.05 - 2.2], [24.5, 0.6]] as const) {
    for (let y = 14; y <= 28; y++)
      for (let x = 32; x <= 39; x++) if (round(x, y, 35.5, cy, 2.6)) paint(x, y, round(x, y, 35.2, cy - 0.4, 1.6) ? [84, 82, 88] : [46, 44, 50])
    paint(35.5 + Math.cos(turn - 1.57) * 1.6, cy + Math.sin(turn - 1.57) * 1.6, [240, 236, 224])
  }
  for (let y = 28; y <= 33; y++) for (let x = 33; x <= 38; x++) paint(x, y, y % 2 ? [204, 202, 194] : [72, 70, 74])
  put(33, 27, on ? [255, 86, 66] : night ? [52, 26, 26] : [122, 62, 58])

  // the picture: scan lines, darker towards the corners, with the window's light on the glass
  for (let y = 0; y < SH; y++)
    for (let x = 0; x < SW; x++) {
      if (!glass(x, y)) {
        paint(SX + x, SY + y, [34, 32, 36])
        continue
      }
      const off = mix([38, 44, 46], [26, 30, 34], y / SH)
      let c: RGB = night ? mix(off, [10, 11, 15], 0.6) : off
      const tall = power > 0.4 ? ((power - 0.4) / 0.6) * (SH / 2) : 0.6
      const wide = power > 0.4 ? SW : (power / 0.4) * (SW / 2)
      if (power > 0 && Math.abs(y - 8) <= tall && Math.abs(x - 11.5) <= wide) {
        const snow = hash(x + Math.floor(t * 30) * 3, y * 7 + Math.floor(t * 30)) * 200 + 30
        c = power < 1 ? [226, 236, 244] : fuzz ? [snow, snow, snow * 1.04] : picture(channel, x, y, t)
        const edge = Math.hypot((x - 11.5) / 12, (y - 8) / 9)
        c = mix(c, [0, 0, 0], (y % 2 ? 0.1 : 0) + Math.max(0, edge - 0.75) * 0.45)
      }
      if (x > 1 && x < 8 && y > 1 && y < 7 && [6, 7, 9].includes(x + y)) c = mix(c, [255, 255, 255], night ? 0.06 : on ? 0.16 : 0.24)
      put(SX + x, SY + y, c)
    }

  // the console, on the line beside the set: two tones, a cartridge in the top, a light, and the lead from the set
  for (const [x0, y0, x1, y1] of [[42, 31, 43, 32], [43, 33, 43, 38], [44, 38, 44, 38]]) line(x0, y0, x1, y1, [58, 56, 64])
  for (let y = 36; y <= LINE - 1; y++)
    for (let x = 45; x <= 58; x++) {
      if (y === 36 && (x === 45 || x === 58)) continue
      paint(x, y, y === 36 ? [222, 220, 214] : y === 37 ? [196, 194, 188] : y === 38 ? (x > 46 && x < 57 ? [94, 90, 98] : [176, 174, 168]) : [132, 130, 126])
    }
  for (let y = 33; y <= 35; y++) for (let x = 48; x <= 54; x++) paint(x, y, y === 33 ? [118, 112, 122] : x > 48 && x < 54 ? (y === 34 ? [214, 82, 66] : [234, 182, 74]) : [84, 80, 88])
  put(57, 37, on ? [255, 86, 66] : night ? [52, 26, 26] : [122, 62, 58])

  // and its controller, hanging over the line by its lead, swinging a little
  const swing = Math.sin(t * 1.3) * 0.9
  for (let k = 0; k <= 4; k++) paint(52 + (swing * k) / 4, LINE - 1 + k, [58, 56, 64])
  const hx = Math.round(48 + swing)
  for (let y = 0; y < 4; y++)
    for (let x = 0; x < 9; x++) {
      if ((y === 0 || y === 3) && (x === 0 || x === 8)) continue
      const pad = (y === 1 && x >= 1 && x <= 3) || (x === 2 && y < 3)
      paint(hx + x, LINE + 4 + y, pad ? [52, 50, 56] : y === 2 && (x === 5 || x === 7) ? [210, 62, 58] : y === 0 ? [216, 214, 208] : [184, 182, 176])
    }

  // at night the picture's light lands on the line in front of the set
  if (night && power > 0) {
    const flick = 0.8 + 0.2 * hash(Math.floor(t * 8), 5)
    const light: RGB = fuzz ? [170, 176, 190] : ([[230, 150, 120], [140, 150, 200], [120, 110, 190], [120, 130, 190], [240, 170, 100]] as RGB[])[channel] ?? [150, 150, 160]
    for (let y = LINE; y < LINE + 5; y++)
      for (let x = 0; x < 42; x++) {
        const a = 64 * flick * power * Math.exp(-(((x - 17) / 12) ** 2) - ((y - LINE) / 2.2) ** 2)
        if (a > 6) put(x, y, light, a)
      }
  }
}
