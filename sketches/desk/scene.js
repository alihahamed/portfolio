// The desk scene, 180 dots by 104: him (figure.js), his laptop in front of him with its lid's back to us, and a
// monitor to one side, turned in towards him so we see its back at an angle. `scene(theme, t)` returns the grid as
// RGBA, row by row. Everything is lit from the upper left, like him.
const SW = 180, SH = 104
const FX = 62, FY = 6 // where his sheet sits in the scene: his middle is column 106
const DESK = 78 // the row where the far edge of the desk is; he's behind it, everything else is on it

const PAL = Object.fromEntries(Object.entries({
  wood: '#4a4038', woodL: '#6f6153', woodS: '#372f29', lip: '#5c5045', front: '#2a2420', frontD: '#1d1916', cord: '#d5d6db', sash: '#5e6169', sill: '#8a8d96',
  shell: '#5b5f6b', shellL: '#9296a3', shellD: '#23252b', bulge: '#42454f', bulgeL: '#787c89', bulgeD: '#17181c', jack: '#4ec07a', plate: '#202228', screw: '#a4a8b4', badge: '#b3b6c1',
  label: '#c3c6cf', labelD: '#6b6e79', bay: '#0b0c0f', usb: '#3b6fd6', hdmi: '#d8d9dd', neck: '#34363d', neckL: '#5c5f6b', neckD: '#1b1c21', foot: '#2a2c32', footL: '#6c6f7a',
  lid: '#bfc2ca', lidL: '#e9ebef', lidD: '#8d919b', hinge: '#50535c', base: '#9a9ea8', baseD: '#4a4d56',
  wire: '#3a3530', wireL: '#9a9da9', plug: '#17181c', led: '#f0a030',
}).map(([k, v]) => [k, hex(v)]))

// The stickers on his lid, in dots. Each is a little picture and the colours its letters stand for.
const STICKERS = [
  { at: [3, 3], art: ['BBBBBBBBB', 'BBBBBBBBB', 'BWWWBWWWB', 'BBWBBWBBB', 'BBWBBWWWB', 'BBWBBBBWB', 'BBWBBWWWB'], ink: { B: '#3178c6', W: '#ffffff' } }, // typescript
  { at: [15, 2], art: ['NNCNNNCNN', 'NNNCNCNNN', 'NCCCCCCCN', 'CNNNCNNNC', 'NCCCCCCCN', 'NNNCNCNNN', 'NNCNNNCNN'], ink: { N: '#20232a', C: '#61dafb' } }, // react
  { at: [28, 4], art: ['.KKKKK.', 'KWKKKWK', 'KWWKKWK', 'KWKWKWK', 'KWKKWWK', 'KWKKKWK', '.KKKKK.'], ink: { K: '#0b0b0c', W: '#ffffff' } }, // next.js
  { at: [4, 14], art: ['DDDCCCDDD', 'DDCCCCCCD', 'DDDDDCCCD', 'DCCCDDDDD', 'CCCCCCCDD', 'DDDCCCDDD'], ink: { D: '#0f172a', C: '#38bdf8' } }, // tailwind
  { at: [16, 12], art: ['SSSGS', 'SSGGS', 'SGGGS', 'GGGGG', 'SGGGS', 'SGGSS', 'SGSSS'], ink: { S: '#1c1c1c', G: '#3ecf8e' } }, // supabase
  { at: [24, 15], art: ['WWWWWWW', 'WBWWWBW', 'WWBWBWW', 'WWWBWWW', 'WWBWBWW', 'WBWWWBW', 'WWWWWWW'], ink: { W: '#f4f4f2', B: '#119eff' } }, // capacitor
  { at: [33, 13], art: ['.WWWWW.', 'WWWKWWW', 'WWKWKWW', 'WWKWKWW', 'WKWWWKW', 'WKWWWKW', '.WWWWW.'], ink: { W: '#f4f4f2', K: '#0b0b0c' } }, // expo
]

// A flat four-sided face seen at an angle: given its size (w by h, in cm) and where its four corners land on the grid
// (top left, top right, bottom right, bottom left), returns how to get from a dot back to a place on the face, and
// from a place on the face to a dot.
function face(w, h, q) {
  const A = [], B = []
  ;[[0, 0], [w, 0], [w, h], [0, h]].forEach(([x, y], i) => {
    const [X, Y] = q[i]
    A.push([x, y, 1, 0, 0, 0, -x * X, -y * X], [0, 0, 0, x, y, 1, -x * Y, -y * Y]); B.push(X, Y)
  })
  for (let i = 0; i < 8; i++) {
    let m = i
    for (let r = i + 1; r < 8; r++) if (Math.abs(A[r][i]) > Math.abs(A[m][i])) m = r
    ;[A[i], A[m]] = [A[m], A[i]]; [B[i], B[m]] = [B[m], B[i]]
    for (let r = 0; r < 8; r++) if (r !== i) {
      const k = A[r][i] / A[i][i]
      for (let c = i; c < 8; c++) A[r][c] -= k * A[i][c]
      B[r] -= k * B[i]
    }
  }
  const [a, b, c, d, e, f, g, h2] = B.map((v, i) => v / A[i][i])
  const det = a * (e - f * h2) - b * (d - f * g) + c * (d * h2 - e * g)
  const I = [[e - f * h2, c * h2 - b, b * f - c * e], [f * g - d, a - c * g, c * d - a * f], [d * h2 - e * g, b * g - a * h2, a * e - b * d]].map((r) => r.map((v) => v / det))
  return {
    to: (s, t) => { const k = g * s + h2 * t + 1; return [(a * s + b * t + c) / k, (d * s + e * t + f) / k] },
    from: (x, y) => { const k = I[2][0] * x + I[2][1] * y + I[2][2]; return [(I[0][0] * x + I[0][1] * y + I[0][2]) / k, (I[1][0] * x + I[1][1] * y + I[1][2]) / k] },
  }
}
// The monitor's back: 54cm by 31.5. Its near edge (on our right, by him) is taller than its far one, and its top and
// bottom edges run away towards the same point off to the left, level with our eyes.
const MON = face(54, 31.5, [[14, 34.7], [72, 28], [72, 73], [14, 64.6]])
const inside = (v, lo, hi) => v >= lo && v <= hi

function scene(theme, t) {
  const night = theme === 'night'
  const P = night ? Object.fromEntries(Object.entries(PAL).map(([k, v]) => [k, k === 'led' ? v : dim(v)])) : PAL
  const g = new Array(SW * SH).fill(null), what = new Uint8Array(SW * SH) // and what each dot is part of: 1 him, 2 the desk, 3 the monitor, 4 the laptop
  let part = 0
  const put = (x, y, c, a = 255) => { x = Math.round(x); y = Math.round(y); if (x >= 0 && x < SW && y >= 0 && y < SH && c) { g[y * SW + x] = [c[0], c[1], c[2], a]; what[y * SW + x] = part } }
  const rect = (x0, y0, x1, y1, c) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) put(x, y, c) }
  // a cable: a run of dots through these points, curving between them
  const cable = (pts, c) => {
    for (let i = 0; i + 2 < pts.length; i += 2) for (let k = 0; k <= 60; k++) {
      const u = k / 60, [a, b, d] = [pts[i], pts[i + 1], pts[i + 2]]
      put((1 - u) ** 2 * a[0] + 2 * (1 - u) * u * b[0] + u * u * d[0], (1 - u) ** 2 * a[1] + 2 * (1 - u) * u * b[1] + u * u * d[1], c)
    }
  }

  // The window behind him, up to our left, where the light comes from. It looks out on the same sky as the top of the
  // page: blue with a sun and clouds drifting by day, dark with a moon and stars by night.
  part = 5
  const WX = 8, WY = 3, WW = 37, WH = 23
  for (let y = 0; y < WH; y++) for (let x = 0; x < WW; x++) {
    if (x === 0 || y === 0 || x === WW - 1 || y === WH - 1 || x === 18 || y === 11) { put(WX + x, WY + y, P.sash); continue }
    let c = night ? mixc([11, 18, 48], [22, 30, 56], y / WH) : mixc([126, 195, 240], [221, 240, 252], y / WH)
    const d = Math.hypot(x - 27, y - 6)
    if (d < 3.2) c = night ? (x - 27 + (y - 6) * 0.4 > 1.3 ? [186, 196, 220] : [233, 237, 248]) : [255, 246, 207] // the moon, darker down one side, or the sun
    else if (!night && d < 5.2) c = mixc(c, [255, 240, 180], 0.45)
    else if (night && hash(x * 3, y * 5) > 0.93) c = mixc(c, [205, 215, 255], 0.45 + 0.4 * Math.sin(t * 1.7 + hash(y, x) * 6)) // stars
    if (!night) for (const [at, row, wide, speed] of [[4, 15, 5, 0.5], [24, 18, 4, 0.35], [40, 5, 3.5, 0.42]]) {
      const cx = ((at + t * speed) % (WW + 14)) - 7
      if (ell(x, y, cx, row, wide, 1.5) || ell(x, y, cx + 1.5, row - 1.2, wide * 0.55, 1.4)) c = [255, 255, 255]
    }
    put(WX + x, WY + y, c)
  }
  rect(WX - 2, WY + WH, WX + WW + 1, WY + WH, P.sill)
  part = 0

  // him
  const him = figure(theme, t)
  for (let y = 0; y < 72; y++) for (let x = 0; x < FW; x++) if (him[y * FW + x]) { g[(y + FY) * SW + x + FX] = him[y * FW + x]; what[(y + FY) * SW + x + FX] = 1 }
  part = 2

  // the desk, dark: its top, catching light along the far edge; a lip along the front; and its front, a slab that
  // runs on down out of the picture
  for (let x = 0; x < SW; x++) {
    put(x, DESK, P.woodL)
    for (let y = DESK + 1; y <= 90; y++) put(x, y, P.wood)
    put(x, 91, P.lip)
    for (let y = 92; y < SH; y++) put(x, y, y > 99 ? P.frontD : P.front)
  }

  // its foot on the desk
  part = 3
  const power = MON.to(40.5, 23), video = MON.to(36, 23), nx = Math.round(MON.to(27, 17)[0])
  for (let y = 81; y <= 84; y++) for (let x = nx - (y === 81 ? 10 : y === 82 ? 12 : 13); x <= nx + (y === 81 ? 10 : y === 82 ? 12 : 13); x++) put(x, y, y === 81 ? P.shellL : y === 84 ? P.neck : P.shell)
  // The back of it: a grey shell, lit along its top and far edges, with a darker housing standing off the middle of
  // it. On the housing: a grille of vents across the top, the square mount with its four screws, the maker's rating
  // label, and along the bottom the bay the ports are set into.
  for (let y = 26; y <= 75; y++) for (let x = 12; x <= 74; x++) {
    const [s, v] = MON.from(x, y)
    if (!inside(s, 0, 54) || !inside(v, 0, 31.5)) continue
    let c = P.shell
    if (s < 1.4 || v < 1.4) c = P.shellL
    if (s > 52.6 || v > 30.2) c = P.shellD
    if (inside(s, 24, 30) && inside(v, 2.3, 3.6)) c = P.badge // the maker's badge
    if ((inside(s, 46, 48) && inside(v, 7, 28.5)) || (inside(v, 27, 28.5) && inside(s, 9.5, 48))) c = P.shellD // the housing's shadow on the shell
    if (inside(s, 8, 46) && inside(v, 5.5, 27)) {
      c = P.bulge
      if (v < 7 || s < 9.6) c = P.bulgeL // lit along its top and far side
      if (s > 44 || v > 25.6) c = P.bulgeD // dark down its near side and underneath
      if (inside(v, 8.2, 11.4) && inside(s, 12, 42) && Math.floor(s / 2) % 2 === 0) c = P.bulgeD // vents
      if (inside(s, 21, 33) && inside(v, 12.5, 22.5)) c = [23, 31].some((a) => Math.abs(s - a) < 1) && [14.2, 20.8].some((b) => Math.abs(v - b) < 1) ? P.screw : P.plate // the mount
      if (inside(s, 10.5, 18.5) && inside(v, 16, 23)) c = (inside(v, 17.4, 18.4) || inside(v, 19.6, 20.6)) && inside(s, 11.8, 17.2) ? P.labelD : P.label // the rating label
      if (inside(s, 29.5, 43.5) && inside(v, 21.6, 25.6)) c = P.bay // the ports, set in
    }
    put(x, y, c)
  }
  for (let y = 28; y <= 73; y++) for (let x = 73; x <= 75; x++) if (y >= 28 + (x - 72) * 0.3 && y <= 73 - (x - 72) * 0.35) put(x, y, P.shellD) // its near side
  // the neck: off the mount and down to the foot, with the hole the cables can go through
  for (let y = Math.round(MON.to(27, 17)[1]); y <= 81; y++) for (let x = nx - 3; x <= nx + 2; x++) put(x, y, x <= nx - 2 ? P.neckL : x >= nx + 1 ? P.neckD : P.neck)
  rect(nx - 1, 75, nx, 77, P.bay)
  // what's plugged into it: a spare blue port; the video lead, whose plug you can see, running down and along the
  // desk to the side of the laptop; and the power lead, down and away over the back of the desk
  put(MON.to(31, 23.6)[0], MON.to(31, 23.6)[1], P.usb); put(MON.to(33.2, 23.6)[0], MON.to(33.2, 23.6)[1], P.jack)
  for (let y = Math.round(power[1]) + 2; y <= DESK; y++) put(Math.round(power[0]) + (y > 74 ? 1 : 0), y, P.wire)
  rect(Math.round(power[0]), Math.round(power[1]), Math.round(power[0]) + 1, Math.round(power[1]) + 1, P.plug)
  cable([[video[0] - 1, video[1] + 2], [video[0] - 1, 74], [video[0] - 1, 80], [video[0] - 1, 86], [video[0] + 5, 86], [76, 86], [82, 84]], P.wireL)
  rect(Math.round(video[0]) - 1, Math.round(video[1]), Math.round(video[0]), Math.round(video[1]) + 1, P.hdmi)

  // the laptop, in front of him: the back of its lid, 43 dots by 29
  const LX = 85, LY = 56, LW = 43, LH = 29
  part = 4
  for (let y = 0; y < LH; y++) for (let x = 0; x < LW; x++) {
    if ((y === 0 && (x === 0 || x === LW - 1))) continue // rounded at the top corners
    let c = P.lid
    if (y <= 1 || x === 0) c = P.lidL // the top edge of the lid, which has some thickness, and its lit side
    if (x === LW - 1 || y === LH - 1) c = P.lidD
    if (y >= LH - 2 && inside(x, 6, LW - 7)) c = P.hinge // the hinge
    put(LX + x, LY + y, c)
  }
  // the back edge of its base under the lid: vents, and a foot at each end
  for (let x = -1; x <= LW; x++) {
    put(LX + x, LY + LH, inside(x, 10, LW - 11) && x % 2 === 0 ? P.baseD : P.base)
    put(LX + x, LY + LH + 1, inside(x, 2, 4) || inside(x, LW - 5, LW - 3) ? P.baseD : P.base)
  }
  for (const { at, art, ink } of STICKERS)
    art.forEach((row, j) => [...row].forEach((ch, i) => ink[ch] && put(LX + at[0] + i, LY + at[1] + j, night ? dim(hex(ink[ch])).map((v) => v * 1.25) : hex(ink[ch]))))
  // plugged into it: the monitor's cable on the left, and its charger on the right, with a light on the plug
  rect(LX - 3, LY + LH, LX - 2, LY + LH + 1, P.plug)
  rect(LX + LW + 1, LY + LH, LX + LW + 2, LY + LH + 1, P.plug); put(LX + LW + 1, LY + LH, P.led)
  // its lead comes forward across the desk, over the front edge and hangs down the front
  cable([[LX + LW + 3, LY + LH + 1], [137, 87], [139, 89], [141, 91], [141, 94], [140, 99], [142, SH]], P.cord)
  // The light. `lit` warms or cools a dot towards a colour by some amount.
  const lit = (x, y, c, k) => { const d = g[y * SW + x]; if (d) for (let i = 0; i < 3; i++) d[i] += (c[i] - d[i]) * k }
  const bell = (v, mid, wide) => Math.exp(-(((v - mid) / wide) ** 2))
  const mx = LX + LW / 2 // the middle of the laptop
  if (night) {
    // At night his screens are the light. The laptop's is strongest on his chest and up under his hood, falling off
    // towards his shoulders; the monitor's comes from our left onto his near arm and side. Between them they throw a
    // soft glow up the wall behind him, light the far edge of the desk, and a strip under the desk's lip glows down
    // its front.
    for (let y = 0; y < SH; y++) for (let x = 0; x < SW; x++) {
      const i = y * SW + x
      if (what[i] === 1) lit(x, y, GLOW, Math.min(0.5, 0.42 * bell(x, mx, 22) * bell(y, LY, 22) + 0.3 * bell(x, 80, 12) * bell(y, 54, 20)))
      else if (what[i] === 2 && y <= 90) lit(x, y, GLOW, 0.34 * bell(x, mx - 8, 40) * bell(y, DESK, 4))
      else if (!g[i] && y < DESK) { const a = 50 * bell(x, mx - 6, 46) * bell(y, 44, 30); if (a > 3) g[i] = [...GLOW, a] }
    }
    for (let x = LX + 1; x < LX + LW - 1; x++) for (let k = 1; k <= 2; k++) lit(x, LY - k, GLOW, 0.3 / k) // spilling over the top of the lid
    for (let y = 29; y <= 72; y++) if (what[y * SW + 76] !== 3) g[y * SW + 76] = [...GLOW, 70] // and round the monitor's near edge
    for (let x = 0; x < SW; x++) { const k0 = 0.25 + 0.6 * bell(x, mx, 70); lit(x, 92, [118, 146, 255], k0); for (let k = 1; k <= 5; k++) lit(x, 92 + k, [118, 146, 255], (0.36 * k0) / k) } // brightest under him, fading to each end
  } else {
    // By day the light comes in from the upper left. He and the monitor throw soft shadows on the wall behind them,
    // down and to the right, and things on the desk shade it on that side.
    for (let y = 0; y < DESK; y++) for (let x = 0; x < SW; x++) {
      const from = x >= 6 && y >= 3 ? what[(y - 3) * SW + x - 6] : 0
      if (!g[y * SW + x] && (from === 1 || from === 3)) g[y * SW + x] = [20, 20, 19, 24]
    }
    for (let y = DESK + 1; y <= 90; y++) for (let x = 0; x < SW; x++) {
      const off = Math.round((y - DESK) * 0.5) + 2 // further from what throws it, the further it's slid over
      if (what[y * SW + x] === 2 && x >= off && [3, 4].includes(what[(y - 1) * SW + x - off]) ) lit(x, y, [0, 0, 0], 0.3)
    }
  }
  return g
}
if (typeof module !== 'undefined') module.exports = { scene, SW, SH }
