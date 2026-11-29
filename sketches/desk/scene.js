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
  wood: '#a08263', woodF: '#b3936f', woodN: '#8d7157', woodL: '#d6b996', woodS: '#6b5644', lip: '#c8aa88', front: '#5f4b3b', cord: '#e4e5e9', casing: '#676a73', sash: '#8a8d96', sill: '#8a8d96', sillT: '#e6e7ea', blind: '#ece8de', blindD: '#c9c4b6', potD: '#5a3a2c', leafD: '#2f5a33',
  rail: '#b3936f', railD: '#8d7157', hang: '#3a3c42', coat: '#66704e', coatL: '#8a956c', coatD: '#3f4631', coatS: '#566043', lining: '#d9792b', wall: '#fafaf9',
  rim: '#ffffff', glassW: '#7d8790', glassB: '#dcd8cc', tea: '#8a4a1c', teaL: '#b0652a', teaD: '#5e2f10', pad: '#f2f4f7', padD: '#c3c8d2', padG: '#9aa0ab', padK: '#24262c', lampB: '#2f3138', lampL: '#5c5f6b', bulb: '#f3ecd6',
  bk1: '#2f4f9e', bk2: '#b0452f', bk4: '#2f7a55', bk5: '#e2a72e', bkP: '#f1ede2',
  back1: '#454852', back2: '#393b44', back3: '#2d2f36', backT: '#9a9da8', backS: '#62656f', backL: '#5d606b', backD: '#212227', stand: '#8a8d98', standL: '#b4b7c0', standD: '#5c5f69', shell: '#5b5f6b', shellL: '#9296a3', shellD: '#23252b', bulge: '#42454f', bulgeL: '#787c89', bulgeD: '#17181c', jack: '#4ec07a', plate: '#202228', screw: '#a4a8b4', badge: '#b3b6c1',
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
  const g = new Array(SW * SH).fill(null), what = new Uint8Array(SW * SH) // and what each dot is part of: 1 him, 2 the desk, 3 the monitor, 4 the laptop, 5 the window and the wall's things, 7 a lead, 8 a thing on the desk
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

  // The window behind him, over his shoulder on our right, running off the edge of the picture. It's where the
  // daylight comes from. A dark casing two dots thick with a paler upright and cross bar; a blind rolled up at the top
  // with its cord hanging; a sill with some thickness, a plant on it, and its shadow on the wall. Through the glass,
  // the same sky as the top of the page (sun and drifting clouds by day, moon and a few stars by night) over a line of
  // flat rooftops with an aerial, where a few windows are lit at night; and now and then a plane goes over.
  part = 5
  const WX = 135, WY = 2, WH = 40, GW = SW - WX - 2, GH = WH - 4 // its left column and top row, its height; how wide and tall the glass is
  const ROOF = [3, 3, 5, 5, 5, 4, 4, 6, 6, 6, 6, 3, 3, 3, 5, 5, 4, 4, 4, 4, 6, 6, 5, 5, 5, 3, 3, 3, 4, 4, 6, 6, 6, 5, 5, 5, 5, 3, 3, 4, 4, 4, 5] // how tall the rooftops are, column by column
  const plane = -4 + (t % 40) * 6 // where the plane is: it crosses in eight seconds, every forty
  for (let y = 0; y < WH; y++) for (let x = 0; x < SW - WX; x++) {
    const gx = x - 2, gy = y - 2
    if (x < 2 || y < 2 || y >= WH - 2) { put(WX + x, WY + y, P.casing); continue }
    if (gx === 21 || gy === 18) { put(WX + x, WY + y, P.sash); continue }
    let c = night ? mixc([11, 18, 48], [22, 30, 56], gy / GH) : mixc(mixc([126, 195, 240], [221, 240, 252], gy / GH), [205, 208, 212], 0.28)
    const d = Math.hypot(gx - 10, gy - 10)
    if (d < 4.3) c = night ? (gx - 10 + (gy - 10) * 0.4 > 1.6 ? [140, 148, 168] : [176, 180, 190]) : [255, 246, 207] // the moon, dimmer down one side, or the sun
    else if (!night && d < 6.5) c = mixc(c, [255, 240, 180], 0.45)
    else if (night && hash(gx * 3, gy * 5) > 0.976) c = mixc(c, [205, 215, 255], hash(gx, gy) > 0.5 ? 0.75 : 0.35 + 0.2 * Math.sin(t * 1.7 + gx)) // stars, some brighter
    if (!night) for (const [at, row, wide, speed] of [[6, 25, 6, 0.5], [30, 28, 5, 0.35], [38, 9, 4.5, 0.42]]) {
      const cx = ((at + t * speed) % (GW + 20)) - 10
      if (ell(gx, gy, cx, row, wide, 1.8) || ell(gx, gy, cx + 2, row - 1.5, wide * 0.55, 1.6)) c = [255, 255, 255]
    }
    if (gy === 7 && gx >= plane && gx <= plane + 2) c = night ? [190, 196, 214] : [246, 247, 250] // the plane
    if (gy === 6 && gx === Math.floor(plane)) c = night ? [190, 196, 214] : [246, 247, 250] // and its tail
    if (gy >= GH - ROOF[gx]) {
      c = night ? [9, 13, 30] : [158, 180, 199] // the rooftops: hazy by day, darker than the sky at night
      const lit = [[4, 2, 0], [13, 3, 1], [22, 4, 0], [33, 2, 2], [39, 3, 0]].find(([wx, up]) => wx === gx && gy === GH - up)
      if (night && lit && !(lit[2] && Math.floor(t / (5 + lit[2] * 3)) % 2)) c = [236, 186, 96] // windows lit over there; two of them go on and off
    }
    if (gx === 31 && gy >= GH - ROOF[31] - 5 && gy < GH - ROOF[31]) c = night ? [9, 13, 30] : [138, 160, 180] // an aerial
    if (gx < 21 && gy > 4 && gy < 18 && [15, 16, 21].includes(gx + gy)) c = mixc(c, [255, 255, 255], night ? 0.1 : 0.32) // light on the glass
    if (gy === 4 || gx === 0) c = c.map((v) => v * 0.78) // the depth of the frame, in shade
    if (gy < 4) c = gy === 3 ? P.blindD : P.blind // the blind, rolled up
    put(WX + x, WY + y, c)
  }
  for (let y = 6; y <= 13; y++) put(WX + 40, WY + y, y === 13 ? P.blindD : P.blind) // its cord
  rect(WX - 3, WY + WH, SW - 1, WY + WH + 2, P.sillT); rect(WX - 3, WY + WH + 3, SW - 1, WY + WH + 3, P.sill) // the sill: its top, and its front edge
  for (let x = WX - 2; x < SW; x++) put(x, WY + WH + 4, night ? [0, 0, 0] : [20, 20, 19], 40) // and its shadow on the wall
  // the plant on the sill, dark against the light
  rect(WX + 5, WY + WH - 2, WX + 7, WY + WH - 1, P.potD)
  ;[[-2, -3], [-1, -5], [0, -6], [1, -4], [2, -5], [3, -3], [0, -3], [1, -2], [-1, -2]].forEach(([dx, dy]) => { for (let y = dy; y < -2 || y === dy; y++) put(WX + 6 + dx, WY + WH + y, P.leafD) })

  // On the wall to our left, a rail with three pegs. On one, his jacket on a hanger, seen from the front: taller
  // than it's wide, shoulders sloping and wider than its hem, a sleeve hanging a little clear of it each side so wall
  // shows between, a zip down the front, a flap over each chest pocket, darker cuffs and hem, and its orange lining
  // showing in the open collar. On another, an empty hanger.
  rect(4, 6, 38, 7, P.rail); rect(4, 8, 38, 8, P.railD)
  ;[14, 24, 33].forEach((x) => { rect(x, 7, x, 9, P.railD); put(x, 10, P.railD) })
  put(33, 11, P.hang); put(33, 12, P.hang)
  for (let k = 0; k <= 7; k++) { put(33 - k, 13 + Math.round(k * 0.45), P.hang); put(33 + k, 13 + Math.round(k * 0.45), P.hang) }
  rect(26, 16, 40, 16, P.hang)
  put(14, 11, P.hang); put(14, 12, P.hang)
  for (let y = 13; y <= 38; y++) for (let x = 2; x <= 26; x++) {
    const a = Math.abs(x - 14), slope = 13 + a * 0.35 // how far from its middle; where the shoulder is in this column
    const body = a <= 7 - (y > 30 ? 1 : 0) && y >= slope, sleeve = a >= 9 && a <= 11 && y >= slope && y <= 34, yoke = a === 8 && y >= slope && y <= 18
    if (!(body || sleeve || yoke)) continue
    let c = P.coat
    if (y < slope + 2) c = P.coatL // light across the shoulders
    if (sleeve) c = y >= 33 ? P.coatD : P.coatS
    if (y >= 37) c = P.coatD // the hem
    if (x === 14) c = P.coatD // the zip
    if (y === 22 && a >= 2 && a <= 5) c = P.coatD // a flap over each chest pocket
    if (y >= 13 && y <= 17 && a <= 18 - y) c = a <= 16 - y ? P.wall : P.lining // the open collar and the lining inside it
    put(x, y, c)
  }
  part = 0

  // him  part = 0

  // him  part = 0

  // him
  const him = figure(theme, t)
  for (let y = 0; y < 72; y++) for (let x = 0; x < FW; x++) if (him[y * FW + FW - 1 - x]) { g[(y + FY) * SW + x + FX] = him[y * FW + FW - 1 - x]; what[(y + FY) * SW + x + FX] = 1 } // flipped left to right, so his lit side faces the window
  // the window's light catches the edge of him that faces it: warm by day, cold and faint at night
  for (let y = FY; y < FY + 56; y++) for (let x = FX + 44; x < FX + FW; x++) {
    const d = g[y * SW + x]
    if (d && what[y * SW + x] === 1 && what[y * SW + x + 1] !== 1) for (let i = 0; i < 3; i++) d[i] += ((night ? [150, 170, 225] : [255, 241, 208])[i] - d[i]) * (night ? 0.22 : 0.6)
  }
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
  // The window's light on the desk: a patch the shape of its panes, slid over to our left as it comes towards us, with
  // the shadows of its two bars across it. Sunlight by day; at night, faint moonlight.
  for (let y = DESK_FAR + 2; y <= DESK_NEAR - 3; y++) for (let k = 0; k < 36; k++) {
    const x = Math.round(144 - (y - DESK_FAR) * 0.55) + k, d = g[y * SW + x]
    if (d && x < SW && k !== 17 && k !== 18 && y !== DESK_FAR + 9) for (let i = 0; i < 3; i++) d[i] += ((night ? [150, 170, 230] : [255, 238, 196])[i] - d[i]) * (night ? 0.1 : 0.32)
  }

  // The monitor, to our left, a little nearer us than he is, square on to us, so we see its back. It's 56 dots by 32,
  // bigger than the laptop's lid. Its back isn't flat: it swells towards the middle, so it's drawn in three bands, each
  // darker than the one above, with the top edge light because we look down on it. On it, a strip of vents, the plate
  // the stand bolts to, and a slot of ports low down. The stand is in front of it: a pale column from the plate down
  // to a foot we see from above, with a hole in it the leads go through. Its near end hides a little of his sleeve.
  part = 3
  const MX = 25, MW = 56, MH = 32, MY = 40 // its left column; how wide and tall it is; its top row
  const MFOOT = DESK_FAR + 10 // the desk row the front of its foot is on
  const COL = MX + 25 // the left column of the stand's column, which is six dots wide
  for (let r = 0; r < 4; r++) rect(MX + 15 + (r ? 1 : 3), MFOOT - 3 + r, MX + 40 - (r ? 1 : 3), MFOOT - 3 + r, r === 0 ? P.standL : r === 3 ? P.standD : P.stand) // the foot
  part = 2; rect(MX + 14, MFOOT + 1, MX + 37, MFOOT + 1, P.woodS); part = 3
  for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) {
    if (Math.min(x, MW - 1 - x) + Math.min(y, MH - 1 - y) < 1) continue // the corners
    let c = y <= 9 ? P.back1 : y <= 22 ? P.back2 : P.back3
    if (y === 5 && inside(x, 18, 37) && x % 2 === 0) c = P.backD // vents
    if (inside(x, 22, 33) && inside(y, 12, 18)) c = y === 12 ? P.backL : P.backD // the plate
    if (inside(x, 34, 43) && inside(y, 26, 27)) c = P.backD // the ports
    if (x === 24 && y >= 19) c = P.backD // the column's shadow on it
    if (y === 0) c = P.backT
    else if (x === MW - 1) c = P.backS
    else if (x === 0 || y === MH - 1) c = P.backD
    put(MX + x, MY + y, c)
  }
  for (let y = MY + 16; y < MFOOT - 3; y++) for (let x = COL; x < COL + 6; x++) put(x, y, x === COL ? P.standD : x === COL + 5 ? P.standL : P.stand) // the column, over the panel and on down
  rect(COL + 2, MY + MH + 4, COL + 3, MY + MH + 6, P.backD) // the hole in it

  // The laptop, in front of him, from behind: a lid 47 dots by 30 with its top corners rounded, leaning back, lit
  // along its top and right edges; a dark hinge along the bottom of it; and under that the back of the base, a
  // slab two dots wider than the lid each side, with vents along it and a foot at each end. At night the lid is a
  // dark shape against him: we're on its unlit side.
  const LX = 83, LY = 55, LW = 47, LH = 30
  const dusk = (c) => (night ? c.map((v) => v * 0.42) : c) // at night we're looking at its unlit side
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
    const tone = (h) => (night ? dim(hex(h)).map((v) => Math.min(255, v * 1.5)) : hex(h)) // dimmer at night, but the brightest things on the lid: they're what the picture is about
    for (let j = -1; j <= art.length; j++) for (let i = -1; i <= art[0].length; i++) {
      if (on(i, j)) put(LX + at[0] + i, LY + at[1] + j, tone(ink[art[j][i]]))
      else if (on(i - 1, j) || on(i + 1, j) || on(i, j - 1) || on(i, j + 1)) put(LX + at[0] + i, LY + at[1] + j, tone('#f6f6f4'))
    }
  }
  // Things on the desk. They're part 8. Each has a row of shadow on the wood under it, a little to our left.
  part = 8
  const shadow = (x0, x1, y) => { part = 2; rect(x0, y, x1, y, P.woodS); part = 8 }
  // Books, at the left end: three in a stack, not squared up (a navy one, one turned so its pages face us between
  // brick-red covers, a green one on top, overhanging), and a mustard one fallen flat in front of it, askew.
  rect(5, DESK_FAR + 7, 27, DESK_FAR + 10, P.bk1); rect(5, DESK_FAR + 7, 27, DESK_FAR + 7, mixc(P.bk1, [255, 255, 255], 0.3))
  rect(7, DESK_FAR + 3, 25, DESK_FAR + 6, P.bkP); rect(7, DESK_FAR + 3, 25, DESK_FAR + 3, P.bk2); rect(7, DESK_FAR + 6, 25, DESK_FAR + 6, P.bk2)
  rect(3, DESK_FAR - 1, 21, DESK_FAR + 2, P.bk4); rect(3, DESK_FAR - 1, 21, DESK_FAR - 1, mixc(P.bk4, [255, 255, 255], 0.35))
  shadow(3, 25, DESK_FAR + 11)
  for (let r = 0; r < 5; r++) for (let c = 0; c < 15; c++) put(10 + c + r, DESK_FAR + 13 + r, r === 4 ? P.bkP : r === 0 ? mixc(P.bk5, [255, 255, 255], 0.3) : P.bk5)
  shadow(12, 27, DESK_FAR + 18)
  // His controller, in front of the monitor's foot: white, two grips, a dark pad between two dark sticks, the buttons
  // in grey. The strip along the top of its pad is lit at night.
  ;['..WWWW....WWWW..', '.WWWWWKKKKWWWWW.', 'WWgWWWKKKKWWWgWW', 'WgggWWKKKKWWgggW', 'WWgWKKWWWWKKWgWW', 'WWWWKKWWWWKKWWWW', 'wwww........wwww', '.ww..........ww.'].forEach((row, j) => [...row].forEach((ch, i) => {
    const c = { W: P.pad, w: P.padD, g: P.padG, K: P.padK }[ch]
    if (c) put(62 + i, DESK_NEAR - 8 + j, night && ch === 'K' && j === 1 ? [79, 140, 255] : c)
  }))
  shadow(62, 65, DESK_NEAR); shadow(73, 76, DESK_NEAR)
  // A lamp, at the right end, in the back corner: a base, a jointed arm up and back over the desk, and a shade that
  // widens downwards, its rim pale. It's on at night.
  const LAMP = [154, DESK_FAR + 10] // the middle of the pool of light it throws on the desk
  rect(164, DESK_FAR + 3, 173, DESK_FAR + 4, P.lampB); rect(164, DESK_FAR + 3, 173, DESK_FAR + 3, P.lampL)
  shadow(163, 171, DESK_FAR + 5)
  for (let k = 0; k <= 17; k++) rect(169 + Math.round(k * 0.35), DESK_FAR + 2 - k, 170 + Math.round(k * 0.35), DESK_FAR + 2 - k, P.lampB) // the lower arm
  for (let k = 0; k <= 16; k++) rect(175 - k, 60 - Math.round(k * 0.18), 175 - k, 61 - Math.round(k * 0.18), P.lampB) // the upper arm
  rect(174, 60, 176, 62, P.lampL) // the joint
  for (let r = 0; r < 6; r++) rect(158 - 1 - r, 59 + r, 158 + 1 + r, 59 + r, r === 5 ? (night ? [224, 168, 80] : P.bulb) : P.lampB) // the shade
  rect(155, 65, 161, 65, night ? [255, 214, 120] : P.bulb) // the light in it
  // Cutting chai, under the lamp: a glass of it, steaming, and an empty one. The glasses are small and ribbed, wider at
  // the top, with a white rim, grey walls, a thick base and dark tea.
  const glass = (x, y, full) => {
    for (let r = 0; r < 9; r++) for (let c = r > 5 ? 1 : 0; c < (r > 5 ? 6 : 7); c++) {
      const wall = c === (r > 5 ? 1 : 0) || c === (r > 5 ? 5 : 6)
      put(x + c, y + r, r === 0 ? P.rim : r === 8 ? P.glassB : wall ? P.glassW : full && r === 2 ? P.teaD : full && r > 2 ? (c % 2 ? P.tea : P.teaL) : r === 7 ? P.tea : mixc(P.wood, [255, 255, 255], 0.35))
    }
    shadow(x - 1, x + 4, y + 9)
  }
  glass(146, DESK_FAR + 4, true); glass(155, DESK_FAR + 7, false)
  for (let i = 0; i < 4; i++) {
    const p = (t * 0.28 + i / 4) % 1, x = Math.round(149 + Math.sin(p * 6 + i * 2) * 1.4), y = Math.round(DESK_FAR + 2 - p * 13)
    for (const dx of [0, 1]) if (![1, 4].includes(what[y * SW + x + dx])) g[y * SW + x + dx] = [...(night ? [202, 163, 106] : [169, 173, 181]), 255 * (1 - p) * 0.7]
  }

  // The leads, drawn last because each lies in front of what it crosses. The monitor's two drop out of its ports,
  // cross to the stand and go through the hole in it. They come out at the foot and part: the power lead goes over the
  // near edge and down the front of the desk; the video lead lies along the desk, behind the controller, round to a
  // plug in the side of the laptop. The laptop's charger, the pale one, with a light on its plug, drops from its other
  // side straight over the near edge and down the front.
  const CX = LX + LW + 2, CY = LY + LH // the charger's plug: its column and its top row
  rect(LX - 4, LY + LH, LX - 3, LY + LH + 1, P.plug)
  rect(CX, CY, CX + 1, CY + 1, P.plug); put(CX, CY, P.led)
  part = 7
  cable([[MX + 36, MY + 28], [MX + 35, MY + MH + 2], [COL + 5, MY + MH + 5], [COL + 3, MY + MH + 5]], lead)
  cable([[MX + 41, MY + 28], [MX + 39, MY + MH + 3], [COL + 5, MY + MH + 6], [COL + 3, MY + MH + 6]], lead)
  cable([[COL + 2, MFOOT + 1], [COL + 2, DESK_NEAR - 3], [COL + 3, DESK_NEAR], [COL + 3, DESK_LIP + 3], [COL + 2, DESK_LIP + 8], [COL - 1, SH - 1]], lead)
  cable([[COL + 4, MFOOT + 1], [COL + 9, MFOOT + 2], [70, MFOOT + 1], [LX - 9, MFOOT + 2], [LX - 6, LY + LH + 3], [LX - 5, LY + LH + 1]], lead)
  cable([[CX + 1, CY + 2], [CX + 2, CY + 5], [CX + 2, DESK_NEAR], [CX + 2, DESK_LIP + 3], [CX + 1, DESK_LIP + 8], [CX - 1, SH - 1]], cord)

  return { g, what, mx: LX + LW / 2, lidTop: LY, monEdge: MX + MW, monMid: MY + MH / 2, monX: MX + MW / 2, lamp: LAMP }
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
//  - The lamp on the desk is the one warm light: a pool on the wood under its shade.
function scene(theme, t) {
  const { g, what, mx, lidTop, monEdge, monMid, monX, lamp } = draw(theme, t)
  if (theme !== 'night') return g
  const day = draw('day', t).g, COOL = [0.82, 0.89, 1] // the colour of the screens' light
  const fall = (x, y, sx, sy, r) => 1 / (1 + ((x - sx) ** 2 + (y - sy) ** 2) / (r * r))
  const him = (x, y) => x >= 0 && x < SW && y >= 0 && y < SH && what[y * SW + x] === 1
  for (let y = 0; y < SH; y++) for (let x = 0; x < SW; x++) {
    const i = y * SW + x, w = what[i]
    let k = 0
    const own = g[i] && ((g[i][0] > 215 && g[i][2] < 140) || (g[i][2] > 200 && g[i][0] < 120)) // a light of its own: the lamp's bulb and rim, the controller's strip
    if ((w === 2 || w === 3 || w === 8) && g[i] && !own) for (let c = 0; c < 3; c++) g[i][c] *= w === 3 ? 0.55 : w === 8 ? 0.7 : 0.5 // the room is dark: the desk and the monitor's back start darker than the drawing has them
    const lens = w === 1 && g[i][2] - g[i][0] > 28 && g[i][2] > 70 // the glass of his glasses, which is already lit: it keeps its colour and isn't washed white
    if (lens) k = 0
    else if (w === 1) k = Math.min(1, 1.25 * fall(x, y, mx, lidTop - 14, 20) * (y < 20 ? 0.35 + 0.65 * sm((y - 8) / 12) : 1) + (x < mx + 6 ? 0.5 * fall(x, y, monEdge + 6, monMid, 18) : 0))
    else if ((w === 2 || w === 7 || w === 8) && y <= DESK_NEAR) k = (0.55 * Math.exp(-(((x - mx) / 34) ** 2) - ((y - DESK_FAR - 2) / 5) ** 2) + 0.45 * Math.exp(-(((x - monX) / 24) ** 2) - ((y - DESK_FAR - 3) / 5) ** 2)) * (w === 7 ? 0.5 : 1)
    else if (!g[i] && y < DESK_FAR) {
      // the wall: lit, except where he stands between it and the screens
      const shade = [[0, 5], [-3, 4], [3, 4], [0, 9], [-5, 7], [5, 7]].filter(([dx, dy]) => him(x + dx, y + dy)).length / 6
      const a = 44 * Math.exp(-(((x - mx) / 54) ** 2) - ((y - 44) / 34) ** 2) * (1 - 0.85 * shade)
      if (a > 3) g[i] = [150, 178, 255, a]
      continue
    }
    if (k > 0.01 && g[i] && day[i]) for (let c = 0; c < 3; c++) g[i][c] += (day[i][c] * COOL[c] - g[i][c]) * k
    // the lamp: a warm pool on the desk under its shade, and on what stands in it
    const lx = Math.abs(x - lamp[0]), ly = Math.abs(y - lamp[1]) // the pool is in two flat steps
    const warm = ![2, 7, 8].includes(w) || own ? 0 : (lx / 10) ** 2 + (ly / 3.5) ** 2 <= 1 ? 0.8 : (lx / 17) ** 2 + (ly / 6) ** 2 <= 1 ? 0.45 : 0
    if (warm > 0.01 && g[i] && day[i]) for (let c = 0; c < 3; c++) g[i][c] += (day[i][c] * [1, 0.86, 0.62][c] - g[i][c]) * warm
  }
  return g
}
if (typeof module !== 'undefined') module.exports = { scene, SW, SH }
