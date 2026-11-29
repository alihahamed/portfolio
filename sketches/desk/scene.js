// The desk scene, 180 dots by 110: him (figure.js), his laptop in front of him with its lid's back to us, and a
// monitor to one side, turned in towards him so we see its back at an angle. `scene(theme, t)` returns the grid as
// RGBA, row by row. By day everything is lit from the upper right, where the window is. At night the light is his
// screens, and it's cast: you see it only where it lands.
const SW = 180, SH = 110
const FX = 62, FY = 6 // where his sheet sits in the scene: his middle is column 106
const DESK_FAR = 76 // the far edge of the desk's top, by him: he's behind it, everything else is on it
const DESK_NEAR = 96 // the last row of the top, nearest us
const DESK_LIP = 97 // the lip along the front edge; the front of the desk is every row below it

const PAL = Object.fromEntries(Object.entries({
  wood: '#a08263', woodF: '#b3936f', woodN: '#8d7157', woodL: '#d6b996', woodS: '#6b5644', lip: '#c8aa88', front: '#5f4b3b', cord: '#e4e5e9', sash: '#5e6169', sill: '#8a8d96',
  shell: '#5b5f6b', shellL: '#9296a3', shellD: '#23252b', bulge: '#42454f', bulgeL: '#787c89', bulgeD: '#17181c', jack: '#4ec07a', plate: '#202228', screw: '#a4a8b4', badge: '#b3b6c1',
  label: '#c3c6cf', labelD: '#6b6e79', bay: '#0b0c0f', usb: '#3b6fd6', hdmi: '#d8d9dd', neck: '#34363d', neckL: '#5c5f6b', neckD: '#1b1c21', foot: '#2a2c32', footL: '#6c6f7a',
  lid: '#bfc2ca', lidL: '#e9ebef', lidD: '#8d919b', hinge: '#50535c', base: '#9a9ea8', baseD: '#4a4d56',
  wire: '#3a3530', wireL: '#9a9da9', plug: '#17181c', led: '#f0a030',
}).map(([k, v]) => [k, hex(v)]))

// The stickers on his lid, in dots: each a little picture, the colours its letters stand for, and where on the lid it
// is. They're different shapes and sizes, stuck on anyhow and overlapping, each with a white edge where it was cut out.
const STICKERS = [
  { at: [4, 5], art: ['BBBBBBBBB', 'BBBBBBBBB', 'BWWWBWWWB', 'BBWBBWBBB', 'BBWBBWWWB', 'BBWBBBBWB', 'BBWBBWWWB'], ink: { B: '#3178c6', W: '#ffffff' } }, // typescript
  { at: [30, 7], art: ['..KKKKK..', '.KKKKKKK.', 'KKWKKKWKK', 'KKWWKKWKK', 'KKWKWKWKK', 'KKWKKWWKK', 'KKWKKKWKK', '.KKKKKKK.', '..KKKKK..'], ink: { K: '#0b0b0c', W: '#ffffff' } }, // next.js
  { at: [3, 16], art: ['...CCC....', '..CCCCCCC.', '.....CCC..', '.CCC......', 'CCCCCCC...', '...CCC....'], ink: { C: '#1fa5e0' } }, // tailwind
  { at: [19, 14], art: ['....GG', '...GG.', '..GG..', '.GGGGG', '...gg.', '..gg..', '.gg...', 'gg....'], ink: { G: '#3ecf8e', g: '#249a66' } }, // supabase: a bolt
  { at: [36, 18], art: ['.KKKKK.', 'KKKWKKK', 'KKWKWKK', 'KKWKWKK', 'KWKKKWK', 'KWKKKWK', '.KKKKK.'], ink: { K: '#0b0b0c', W: '#ffffff' } }, // expo
  { at: [15, 2], art: ['.NCNNNNNCN.', 'NNNCNNNCNNN', 'NCCCCCCCCCN', 'CNNNCNCNNNC', 'CNNNNWNNNNC', 'CNNNCNCNNNC', 'NCCCCCCCCCN', 'NNNCNNNCNNN', '.NCNNNNNCN.'], ink: { N: '#20232a', C: '#61dafb', W: '#ffffff' } }, // react: an atom, on top of its neighbours
]

const inside = (v, lo, hi) => v >= lo && v <= hi

// Everything in the scene as it would be drawn in that theme with no light cast on it. Returns the grid, what each dot
// is part of, and where the screens are.
function draw(theme, t) {
  const night = theme === 'night'
  const P = night ? Object.fromEntries(Object.entries(PAL).map(([k, v]) => [k, k === 'led' ? v : dim(v)])) : PAL
  const g = new Array(SW * SH).fill(null), what = new Uint8Array(SW * SH) // and what each dot is part of: 1 him, 2 the desk, 3 the monitor, 4 the laptop, 5 the window, 7 a lead
  let part = 0
  const put = (x, y, c, a = 255) => { x = Math.round(x); y = Math.round(y); if (x >= 0 && x < SW && y >= 0 && y < SH && c) { g[y * SW + x] = [c[0], c[1], c[2], a]; what[y * SW + x] = part } }
  const rect = (x0, y0, x1, y1, c) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) put(x, y, c) }
  // A cable: a run of dots, one dot thick, through every one of these points, curving smoothly from each to the next.
  // Where the curve would turn a square corner the corner dot is left out, so the run never thickens. Each dot is as
  // faint as the dot it lies on, so a lead fades out with the front of the desk at the bottom of the picture.
  const cable = (pts, c) => {
    const p = (i) => pts[Math.max(0, Math.min(pts.length - 1, i))], dots = []
    for (let i = 0; i + 1 < pts.length; i++) for (let k = 0; k <= 200; k++) { // ponytail: 200 steps a stretch, enough while no two points are more than 100 dots apart
      const u = k / 200, [a, b, d, e] = [p(i - 1), p(i), p(i + 1), p(i + 2)]
      const at = [0, 1].map((j) => Math.round(0.5 * (2 * b[j] + (d[j] - a[j]) * u + (2 * a[j] - 5 * b[j] + 4 * d[j] - e[j]) * u * u + (3 * b[j] - a[j] - 3 * d[j] + e[j]) * u ** 3)))
      const last = dots[dots.length - 1], prev = dots[dots.length - 2]
      if (last && last[0] === at[0] && last[1] === at[1]) continue
      if (prev && Math.abs(prev[0] - at[0]) <= 1 && Math.abs(prev[1] - at[1]) <= 1) dots.pop()
      dots.push(at)
    }
    for (const [x, y] of dots) put(x, y, c, g[y * SW + x]?.[3] ?? 255)
  }
  // The leads' colours. The two from the monitor are dark; the laptop's charger is the pale one. Neither is a light, so
  // at night these are what they look like unlit: the dark ones darker than the wood, the pale one a dull grey.
  const lead = P.wire, cord = night ? P.cord.map((v) => v * 0.62) : P.cord

  // The window behind him, over his shoulder on our right, big and running off the edge of the picture. It's where
  // the light comes from, and it looks out on the same sky as the top of the page: blue with a sun and clouds
  // drifting by day, dark with a moon and stars by night.
  part = 5
  const WX = 132, WY = 2, WW = 52, WH = 40
  for (let y = 0; y < WH; y++) for (let x = 0; x < WW; x++) {
    if (x === 0 || y === 0 || y === WH - 1 || x === 27 || y === 19) { put(WX + x, WY + y, P.sash); continue }
    let c = night ? mixc([11, 18, 48], [22, 30, 56], y / WH) : mixc([126, 195, 240], [221, 240, 252], y / WH)
    const d = Math.hypot(x - 15, y - 9)
    if (d < 4.6) c = night ? (x - 15 + (y - 9) * 0.4 > 1.8 ? [186, 196, 220] : [233, 237, 248]) : [255, 246, 207] // the moon, darker down one side, or the sun
    else if (!night && d < 7) c = mixc(c, [255, 240, 180], 0.45)
    else if (night && hash(x * 3, y * 5) > 0.93) c = mixc(c, [205, 215, 255], 0.45 + 0.4 * Math.sin(t * 1.7 + hash(y, x) * 6)) // stars
    if (!night) for (const [at, row, wide, speed] of [[6, 27, 7, 0.5], [30, 32, 5.5, 0.35], [44, 8, 5, 0.42], [20, 23, 4, 0.3]]) {
      const cx = ((at + t * speed) % (WW + 20)) - 10
      if (ell(x, y, cx, row, wide, 1.9) || ell(x, y, cx + 2, row - 1.6, wide * 0.55, 1.8)) c = [255, 255, 255]
    }
    put(WX + x, WY + y, c)
  }
  rect(WX - 2, WY + WH, SW - 1, WY + WH, P.sill)
  part = 0

  // him
  const him = figure(theme, t)
  for (let y = 0; y < 72; y++) for (let x = 0; x < FW; x++) if (him[y * FW + FW - 1 - x]) { g[(y + FY) * SW + x + FX] = him[y * FW + FW - 1 - x]; what[(y + FY) * SW + x + FX] = 1 } // flipped left to right, so his lit side faces the window
  part = 2

  // The desk, wood. Its top is a plane we look down on, in three flat tones that darken towards us, each band deeper
  // than the one behind it, with light along the far edge. Then a lighter lip along the front edge, and under that
  // its front, the darkest, a slab that runs on down and fades out at the bottom of the picture.
  for (let x = 0; x < SW; x++) {
    put(x, DESK_FAR, P.woodL)
    for (let y = DESK_FAR + 1; y <= DESK_NEAR; y++) put(x, y, y <= DESK_FAR + 5 ? P.woodF : y <= DESK_FAR + 13 ? P.wood : P.woodN)
    put(x, DESK_LIP, P.lip)
    for (let y = DESK_LIP + 1; y < SH; y++) put(x, y, P.front, y < SH - 7 ? 255 : 255 - (y - (SH - 8)) * 30)
  }

  // The monitor, to our left, stood on end (taller than it's wide), turned in towards him, seen from behind and a
  // little above. It's drawn straight onto the grid: its back is a slanted box, 25 dots by 45, whose far end sits
  // higher than its near end by one dot every five, so its edges step evenly. You see its back, its top, and the edge
  // nearest him.
  part = 3
  const MX = 36, MW = 25, MH = 45, MY = 37 // its far column; how wide and tall its back is; the row its top is on at the near end
  const MFOOT = MY + MH + 7 // the desk row the near edge of its foot is on: it stands a little nearer us than the laptop does
  const topAt = (x) => MY - Math.round((MX + MW - 1 - x) / 5)
  // its foot on the desk, a slab, and its shadow
  for (let k = 0; k < 3; k++) rect(MX + 4 - k, MFOOT - 2 + k, MX + 23 - k, MFOOT - 2 + k, k === 0 ? P.shellL : P.shell)
  part = 2; rect(MX + 1, MFOOT + 1, MX + 21, MFOOT + 1, P.woodS); part = 3
  for (let x = MX; x < MX + MW; x++) for (let v = -2; v < MH; v++) {
    const s = x - MX, y = topAt(x) + v
    if (v < 0) { put(x - v, y, P.shellL); continue } // its top, lit
    let c = P.shell
    if (s === 0 || v === MH - 1) c = P.shellD
    if (inside(s, 4, 20) && inside(v, 7, 37)) {
      // a housing stands off the middle of its back, a tone darker, lit along its top and near side
      c = v === 7 || s === 20 ? P.bulgeL : v === 37 || s === 4 ? P.bulgeD : P.bulge
      if ([10, 12].includes(v) && inside(s, 7, 17) && s % 2 === 1) c = P.bulgeD // two rows of vents
      if (inside(s, 8, 15) && inside(v, 17, 24)) c = [9, 14].includes(s) && [18, 23].includes(v) ? P.screw : P.plate // the mount, four screws
      if (inside(s, 6, 10) && inside(v, 28, 34)) c = [30, 32].includes(v) && inside(s, 7, 9) ? P.labelD : P.label // the rating label
      if (inside(s, 15, 18) && inside(v, 26, 35)) c = inside(s, 16, 17) ? (inside(v, 27, 28) ? P.hdmi : inside(v, 30, 31) ? P.screw : v === 34 ? P.usb : P.bay) : P.bay // the ports, set in, down its near side now it's on end: two plugs and a spare
    }
    put(x, y, c)
  }
  for (let v = 0; v < MH; v++) for (let k = 1; k <= 2; k++) put(MX + MW - 1 + k, MY + v - k, k === 1 ? P.shellL : P.shell) // the edge nearest him, lit
  for (let y = topAt(MX + 12) + 25; y <= MFOOT - 2; y++) for (let x = MX + 10; x <= MX + 13; x++) put(x, y, x === MX + 13 ? P.shellL : x === MX + 10 ? P.neckD : P.neck) // the neck, from the mount down to the foot
  // The laptop, in front of him, from behind: a lid 47 dots by 30 with its top corners rounded, leaning back, lit
  // along its top and right edges; a dark hinge along the bottom of it; and under that the back of the base, a
  // slab two dots wider than the lid each side, with vents along it and a foot at each end. At night the lid is a
  // dark shape against him: we're on its unlit side.
  const LX = 83, LY = 55, LW = 47, LH = 30
  const dusk = (c) => (night ? c.map((v) => v * 0.5) : c) // at night we're looking at its unlit side
  part = 2
  rect(LX - 1, LY + LH + 3, LX + LW + 2, LY + LH + 3, P.woodS) // its shadow, where it sits on the desk
  part = 4
  for (let y = 0; y < LH; y++) for (let x = 0; x < LW; x++) {
    const in1 = Math.min(x, LW - 1 - x)
    if (in1 + y < 2) continue // the rounded corners
    let c = P.lid
    if (y <= 1 || x === LW - 1 || in1 + y === 2) c = P.lidL
    if (x === 0 || y === LH - 1) c = P.lidD
    if (y >= LH - 2 && inside(x, 5, LW - 6)) c = P.hinge
    put(LX + x, LY + y, dusk(c))
  }
  for (let x = -2; x <= LW + 1; x++) {
    put(LX + x, LY + LH, dusk(P.lidL)) // the top of the base
    put(LX + x, LY + LH + 1, dusk(inside(x, 9, LW - 10) && x % 2 === 0 ? P.baseD : P.base)) // its back edge, with vents
    put(LX + x, LY + LH + 2, dusk(inside(x, 1, 4) || inside(x, LW - 5, LW - 2) ? P.baseD : P.base)) // and its feet
  }
  for (const { at, art, ink } of STICKERS) {
    const on = (i, j) => art[j]?.[i] && art[j][i] !== '.'
    const tone = (h) => (night ? dim(hex(h)).map((v) => v * 1.05) : hex(h)) // dark at night like the lid they're on, but still told apart
    for (let j = -1; j <= art.length; j++) for (let i = -1; i <= art[0].length; i++) {
      if (on(i, j)) put(LX + at[0] + i, LY + at[1] + j, tone(ink[art[j][i]]))
      else if (on(i - 1, j) || on(i + 1, j) || on(i, j - 1) || on(i, j + 1)) put(LX + at[0] + i, LY + at[1] + j, tone('#f6f6f4'))
    }
  }
  // The leads, drawn last because each lies in front of what it crosses. Two come out of the plugs in the monitor's
  // bay, drop down its back to its neck, and run down the neck as one bundle, in the column beside it, onto the
  // foot. There they part. The power lead bears off to our left, over the near edge and down the front of the desk,
  // towards a socket. The video lead goes the other way, lying slack on the desk round to a plug in the side of the
  // laptop. The laptop's charger, the pale one, with a light on its plug, droops to the desk from its other side,
  // and goes over the near edge and down the front the same way.
  const NECK = MX + 14 // the column the bundle runs down, against the neck
  const CX = LX + LW + 2, CY = LY + LH // the charger's plug: its column and its top row
  rect(LX - 4, LY + LH, LX - 3, LY + LH + 1, P.plug)
  rect(CX, CY, CX + 1, CY + 1, P.plug); put(CX, CY, P.led)
  part = 7
  cable([[MX + 17, topAt(MX + 17) + 32], [MX + 17, topAt(MX + 17) + 36], [NECK + 1, topAt(NECK) + MH - 4], [NECK, topAt(NECK) + MH + 1], [NECK, MFOOT - 2], [NECK - 1, DESK_NEAR - 3], [NECK - 3, DESK_NEAR], [NECK - 4, DESK_LIP + 2], [NECK - 5, DESK_LIP + 6], [NECK - 9, SH - 1]], lead)
  cable([[MX + 17, topAt(MX + 17) + 29], [MX + 19, topAt(MX + 19) + 33], [MX + 18, topAt(MX + 18) + 39], [NECK, topAt(NECK) + MH - 2], [NECK, MFOOT - 2], [NECK + 2, MFOOT + 2], [NECK + 9, MFOOT + 4], [LX - 12, MFOOT + 3], [LX - 7, LY + LH + 3], [LX - 5, LY + LH + 1]], lead)
  cable([[CX + 2, CY + 1], [CX + 5, CY + 3], [CX + 7, DESK_NEAR - 5], [CX + 5, DESK_NEAR - 2], [CX + 2, DESK_NEAR], [CX + 1, DESK_LIP + 3], [CX - 1, DESK_LIP + 8], [CX - 5, SH - 1]], cord)

  return { g, what, mx: LX + LW / 2, lidTop: LY, monEdge: MX + MW + 2, monMid: MY + MH / 2 }
}

// The scene. By day it's the drawing as it is. At night the drawing is the dark one, and his two screens light it. We
// never see a screen: they face him. So there's no glow in the air and nothing round the screens' edges; the light
// shows only where it lands. Each dot that's lit is taken from its night colour towards its day colour (seen in cool
// screen light) by how much light reaches it.
//  - Him: the laptop's screen is tilted up at him, so it's strongest on his face and chest and falls away over his
//    shoulders and down his arms; the top of his hood gets little. The monitor adds a little from our left.
//  - The desk: dark, except the strip between the laptop and him and a patch by the monitor.
//  - The backs of the laptop and the monitor: none. They're the unlit side, dark shapes against him.
//  - The wall behind him: a broad soft field of light, and in it his shadow, bigger than he is, thrown up and back.
function scene(theme, t) {
  const { g, what, mx, lidTop, monEdge, monMid } = draw(theme, t)
  if (theme !== 'night') return g
  const day = draw('day', t).g, COOL = [0.82, 0.89, 1] // the colour of the screens' light
  const fall = (x, y, sx, sy, r) => 1 / (1 + ((x - sx) ** 2 + (y - sy) ** 2) / (r * r))
  const him = (x, y) => x >= 0 && x < SW && y >= 0 && y < SH && what[y * SW + x] === 1
  for (let y = 0; y < SH; y++) for (let x = 0; x < SW; x++) {
    const i = y * SW + x, w = what[i]
    let k = 0
    if ((w === 2 || w === 3) && g[i]) for (let c = 0; c < 3; c++) g[i][c] *= w === 2 ? 0.5 : 0.7 // the room is dark: the desk and the monitor's back start darker than the drawing has them
    if (w === 1) k = Math.min(1, 1.25 * fall(x, y, mx, lidTop - 14, 20) * (y < 20 ? 0.35 + 0.65 * sm((y - 8) / 12) : 1) + (x < mx + 6 ? 0.5 * fall(x, y, monEdge + 6, monMid, 18) : 0))
    else if ((w === 2 || w === 7) && y <= DESK_NEAR) k = (0.55 * Math.exp(-(((x - mx) / 34) ** 2) - ((y - DESK_FAR - 2) / 5) ** 2) + 0.45 * Math.exp(-(((x - monEdge - 8) / 12) ** 2) - ((y - DESK_FAR - 4) / 7) ** 2)) * (w === 7 ? 0.5 : 1)
    else if (!g[i] && y < DESK_FAR) {
      // the wall: lit, except where he stands between it and the screens
      const shade = [[0, 5], [-3, 4], [3, 4], [0, 9], [-5, 7], [5, 7]].filter(([dx, dy]) => him(x + dx, y + dy)).length / 6
      const a = 44 * Math.exp(-(((x - mx) / 54) ** 2) - ((y - 44) / 34) ** 2) * (1 - 0.85 * shade)
      if (a > 3) g[i] = [150, 178, 255, a]
      continue
    }
    if (k > 0.01 && g[i] && day[i]) for (let c = 0; c < 3; c++) g[i][c] += (day[i][c] * COOL[c] - g[i][c]) * k
  }
  return g
}
if (typeof module !== 'undefined') module.exports = { scene, SW, SH }
