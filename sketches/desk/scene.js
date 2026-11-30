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
  wood: '#a08263', woodF: '#b3936f', woodN: '#8d7157', woodL: '#d6b996', woodS: '#6b5644', lip: '#c8aa88', front: '#5f4b3b', cord: '#e4e5e9', sash: '#8a8d96', sill: '#8a8d96', sillT: '#e6e7ea', blind: '#ece8de', blindD: '#c9c4b6', potD: '#5a3a2c', leafD: '#2f5a33',
  rail: '#b3936f', railD: '#8d7157', hang: '#3a3c42', coat: '#66704e', coatL: '#8a956c', coatD: '#3f4631', coatS: '#566043', lining: '#d9792b', wall: '#fafaf9',
  rim: '#ffffff', glassW: '#7d8790', glassB: '#dcd8cc', tea: '#8a4a1c', teaL: '#b0652a', teaD: '#5e2f10', pad: '#f2f4f7', padD: '#c3c8d2', padG: '#9aa0ab', padK: '#24262c', lampB: '#2f3138', lampL: '#5c5f6b', bulb: '#f3ecd6',
  bk1: '#2f4f9e', bk2: '#b0452f', bk4: '#2f7a55', bk5: '#e2a72e', bk6: '#d9792b', bkP: '#f1ede2', bkPD: '#cfc8b6', gilt: '#d9c27a', ribbon: '#c0392b',
  back1: '#555864', back2: '#393b44', back3: '#2d2f36', backT: '#9a9da8', backS: '#62656f', backL: '#5d606b', backD: '#212227', stand: '#8a8d98', standL: '#b4b7c0', standD: '#5c5f69', shell: '#5b5f6b', shellL: '#9296a3', shellD: '#23252b', bulge: '#42454f', bulgeL: '#787c89', bulgeD: '#17181c', jack: '#4ec07a', plate: '#202228', screw: '#a4a8b4', badge: '#b3b6c1',
  label: '#c3c6cf', labelD: '#6b6e79', bay: '#0b0c0f', usb: '#3b6fd6', hdmi: '#d8d9dd', neck: '#34363d', neckL: '#5c5f6b', neckD: '#1b1c21', foot: '#2a2c32', footL: '#6c6f7a',
  lid: '#9ea2ad', lidL: '#eef0f3', lidD: '#6f737d', lidB: '#8b8f9a', mark: '#f4f5f7', hinge: '#50535c', hingeD: '#3a3d45', base: '#7d818c', baseD: '#55585f',
  wire: '#3a3530', wireL: '#9a9da9', plug: '#17181c', led: '#f0a030',
}).map(([k, v]) => [k, hex(v)]))

// The stickers on his lid, in dots. Each is a small piece of backing, round or square, six to eight dots across, in
// white, black or a colour, with a simple mark on it; that backing is what makes it a sticker and not paint. They're
// stuck here and there round the apple, not in rows, two of them overlapping, with bare lid between. Each is a little picture, the colours its
// letters stand for, and where on the back of the lid its top left dot is.
const STICKERS = [
  { at: [3, 3], art: ['BBBBBBB', 'BWWWBWW', 'BBWBBWB', 'BBWBBBW', 'BBWBWWB', 'BBBBBBB'], ink: { B: '#3a74b8', W: '#f2f4f7' } }, // typescript: TS on a blue square
  { at: [12, 7], art: ['.NNNNN.', 'NNCNCNN', 'NCNNNCN', 'NNNCNNN', 'NCNNNCN', 'NNCNCNN', '.NNNNN.'], ink: { N: '#23303f', C: '#59c8e8' } }, // react: an atom on a dark round one
  { at: [34, 3], art: ['.KKKK.', 'KWKKWK', 'KWWKWK', 'KWKWWK', 'KWKKWK', '.KKKK.'], ink: { K: '#1c1d21', W: '#f2f4f7' } }, // next.js: N on a black disc
  { at: [7, 19], art: ['.WWWWWW.', 'WWWTTWWW', 'WWTTTTWW', 'WWWWTTTW', 'WTTWWWWW', 'WTTTTWWW', '.WTTWWW.'], ink: { W: '#f2f4f7', T: '#2aa7c4' } }, // tailwind: two waves on a white one
  { at: [29, 18], art: ['.DDD.', 'DDDGD', 'DDGGD', 'DGGGD', 'DGGDD', 'DGDDD', '.DDD.'], ink: { D: '#22262b', G: '#3fcf8e' } }, // supabase: a bolt on a dark one
  { at: [38, 8], art: ['.WWWWW.', 'WWWKWWW', 'WWKWKWW', 'WWKWKWW', 'WKWWWKW', 'WKWWWKW', '.WWWWW.'], ink: { W: '#f2f4f7', K: '#1c1d21' } }, // expo, on a white round one, overlapping the next.js one
]

const inside = (v, lo, hi) => v >= lo && v <= hi

// Everything in the scene as it would be drawn in that theme with no light cast on it. Returns the grid, what each dot
// is part of, and where the screens are. `final` is for the picture itself, not for working out the night's light.
function draw(theme, t, final) {
  const night = theme === 'night'
  const P = night ? Object.fromEntries(Object.entries(PAL).map(([k, v]) => [k, k === 'led' ? v : dim(v)])) : PAL
  const g = new Array(SW * SH).fill(null), what = new Uint8Array(SW * SH) // and what each dot is part of: 1 him, 2 the desk, 3 the monitor, 4 the laptop, 5 the window and the wall's things, 7 a lead, 8 a thing on the desk
  let part = 0
  // By day the wall behind everything is a pale warm grey, a tone darker than the page, fading in over the top few
  // rows, so the pale things in the room (the lid, the window's frame, a glass) show against it.
  const WALL = [232, 229, 221]
  if (!night) for (let y = 0; y < DESK_FAR; y++) for (let x = 0; x < SW; x++) g[y * SW + x] = [...WALL, Math.min(255, 50 + y * 42)]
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

  // The window, in the wall behind him, up to our right. It's set back into the wall: you see the thickness of the
  // wall round it, in shade along the top and down the left and lit along the bottom and down the right, then a thin
  // frame with an upright and a cross bar, then the glass. Under it a sill stands out from the wall, with a plant on
  // it and its shadow below. A blind is rolled up at the top with its cord hanging. Through the glass, the same sky as
  // the top of the page (sun and drifting clouds by day, moon and a few stars by night) over a line of flat rooftops
  // with an aerial, where a few windows are lit at night; and now and then a plane goes over.
  part = 5
  const WX = 137, WY = 5, WW = 36, WH = 29, GW = WW - 6, GH = WH - 5 // its left column and top row; how wide and tall the opening in the wall is; and the glass
  const ROOF = [3, 3, 5, 5, 5, 4, 4, 6, 6, 6, 3, 3, 3, 5, 5, 4, 4, 4, 6, 6, 5, 5, 3, 3, 4, 4, 5, 5, 5, 3] // how tall the rooftops are, column by column
  const plane = -4 + (t % 40) * 5 // where the plane is: it crosses in a few seconds, every forty
  const shadeOf = (c, k) => c.map((v) => v * k)
  for (let y = 0; y < WH; y++) for (let x = 0; x < WW; x++) {
    const gx = x - 3, gy = y - 3
    if (x < 2 || y < 2) { put(WX + x, WY + y, night ? [14, 16, 24] : shadeOf(WALL, 0.74)); continue } // the wall's thickness, in shade
    if (x >= WW - 1 || y >= WH - 1) { put(WX + x, WY + y, night ? [30, 33, 46] : [246, 244, 238]); continue } // and lit
    if (x === 2 || y === 2 || x === WW - 2 || y === WH - 2 || gx === 14 || gy === 11) { put(WX + x, WY + y, P.sash); continue } // the frame and its bars
    let c = night ? mixc([11, 18, 48], [22, 30, 56], gy / GH) : mixc(mixc([126, 195, 240], [221, 240, 252], gy / GH), [205, 208, 212], 0.28)
    const d = Math.hypot(gx - 7, gy - 7)
    if (d < 3.3) c = night ? (gx - 7 + (gy - 7) * 0.4 > 1.2 ? [140, 148, 168] : [176, 180, 190]) : [255, 246, 207] // the moon, dimmer down one side, or the sun
    else if (!night && d < 5) c = mixc(c, [255, 240, 180], 0.45)
    else if (night && hash(gx * 3, gy * 5) > 0.972) c = mixc(c, [205, 215, 255], hash(gx, gy) > 0.5 ? 0.75 : 0.35 + 0.2 * Math.sin(t * 1.7 + gx)) // stars, some brighter
    if (!night) for (const [at, row, wide, speed] of [[4, 15, 4.5, 0.4], [22, 17, 4, 0.28], [26, 6, 3.5, 0.34]]) {
      const cx = ((at + t * speed) % (GW + 16)) - 8
      if (ell(gx, gy, cx, row, wide, 1.5) || ell(gx, gy, cx + 1.5, row - 1.2, wide * 0.55, 1.3)) c = [255, 255, 255]
    }
    if (gy === 5 && gx >= plane && gx <= plane + 2) c = night ? [190, 196, 214] : [246, 247, 250] // the plane
    if (gy === 4 && gx === Math.floor(plane)) c = night ? [190, 196, 214] : [246, 247, 250] // and its tail
    if (gy >= GH - ROOF[gx]) {
      c = night ? [9, 13, 30] : [158, 180, 199] // the rooftops: hazy by day, darker than the sky at night
      const lit = [[3, 2, 0], [9, 3, 1], [16, 4, 0], [23, 2, 2], [27, 3, 0]].find(([wx, up]) => wx === gx && gy === GH - up)
      if (night && lit && !(lit[2] && Math.floor(t / (5 + lit[2] * 3)) % 2)) c = [236, 186, 96] // windows lit over there; two of them go on and off
    }
    if (gx === 20 && gy >= GH - ROOF[20] - 4 && gy < GH - ROOF[20]) c = night ? [9, 13, 30] : [138, 160, 180] // an aerial
    if (gx < 14 && gy > 3 && gy < 11 && [10, 11, 15].includes(gx + gy)) c = mixc(c, [255, 255, 255], night ? 0.1 : 0.32) // light on the glass
    if (gy === 3 || gx === 0) c = shadeOf(c, 0.8) // the frame's shadow on the glass
    if (gy < 3) c = gy === 2 ? P.blindD : P.blind // the blind, rolled up
    put(WX + x, WY + y, c)
  }
  for (let y = 6; y <= 11; y++) put(WX + 29, WY + y, y === 11 ? P.blindD : P.blind) // its cord
  rect(WX - 2, WY + WH, WX + WW + 1, WY + WH + 1, P.sillT); rect(WX - 2, WY + WH + 2, WX + WW + 1, WY + WH + 2, P.sill) // the sill: its top, and its front edge
  for (let x = WX - 1; x <= WX + WW + 1; x++) for (let k = 3; k <= 4; k++) put(x - (k - 3), WY + WH + k, night ? [5, 6, 9] : shadeOf(WALL, k === 3 ? 0.82 : 0.9)) // and its shadow on the wall, down and to our left
  // the plant on the sill, dark against the light
  rect(WX + 6, WY + WH - 2, WX + 8, WY + WH - 1, P.potD)
  ;[[-2, -3], [-1, -5], [0, -6], [1, -4], [2, -5], [3, -3], [0, -3], [1, -2], [-1, -2]].forEach(([dx, dy]) => { for (let y = dy; y < -2 || y === dy; y++) put(WX + 7 + dx, WY + WH + y, P.leafD) })
  part = 0

  // him, flipped left to right so his lit side faces the window
  const him = figure(theme, t, { deep: final && !night })
  for (let y = 0; y < 72; y++) for (let x = 0; x < FW; x++) if (him[y * FW + FW - 1 - x]) { g[(y + FY) * SW + x + FX] = him[y * FW + FW - 1 - x]; what[(y + FY) * SW + x + FX] = 1 } // flipped left to right, so his lit side faces the window
  // the window's light catches the edge of him that faces it: warm by day, cold and faint at night
  for (let y = FY; y < FY + 56; y++) for (let x = FX + 44; x < FX + FW; x++) {
    const d = g[y * SW + x]
    if (d && !d[4] && what[y * SW + x] === 1 && what[y * SW + x + 1] !== 1) for (let i = 0; i < 3; i++) d[i] += ((night ? [150, 170, 225] : [255, 241, 208])[i] - d[i]) * (night ? 0.22 : 0.6)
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

  // The monitor, to our left, turned in towards him, so its outer end is further from us than its inner end. It's
  // drawn in perspective: we're a little above the desk, level with his chest (row 48), so everything on the monitor
  // shrinks towards a point far off to the left on that row. Its near end is 39 dots tall and its far end 28; its top
  // edge falls a little towards the far end and its bottom edge rises more. We see no top face (its top is above our
  // eye), but we do see the edge of its near end, three dots of it, lit. On its back: a raised housing in a lighter
  // tone with a row of vents, the plate the stand bolts to, a slot of ports under the housing, and a badge. The stand
  // is the same dark metal: an upright column from the plate down to a flat foot on the desk, turned the same way as
  // the screen, with a hole in the column the leads go through.
  part = 3
  const MN = 71, MF = 17, HZ = 48 // the columns of its near and far ends; the row our eye is level with
  const kAt = (x) => 1 - (0.28 * (MN - x)) / (MN - MF) // how big things are in this column, against the near end
  const topAt = (x) => Math.round(HZ - 15 * kAt(x)), botAt = (x) => Math.round(HZ + 23 * kAt(x))
  const COL = 40 // the left column of the stand's column, which is six dots wide
  // The foot: a flat plate lying on the desk. Its long edges run off towards the same far point as the screen's, a
  // row up every seven columns, and each row nearer us starts four columns further left. `r` is how far a dot is
  // across the plate from its far edge, `u` how far along it from its right end.
  const FR = 56, F0 = 84, FL = 20, FD = 3
  for (let y = F0 - 5; y <= F0 + 8; y++) for (let x = FR - FL - 4 * FD - 4; x <= FR; x++) {
    const r = (y - F0 + (FR - x) / 7) / (11 / 7), u = FR - x - 4 * r
    if (u < 0 || u > FL || r < 0) continue
    if (r < FD) put(x, y, r < 0.7 ? P.footL : P.hinge)
    else if (r < FD + 0.7) put(x, y, P.foot) // its front edge
    else if (night && r < FD + 1.4) { part = 2; put(x, y, P.woodS); part = 3 } // and, at night, a line of shadow under it
  }
  for (let x = MF; x <= MN; x++) {
    const k = kAt(x), t0 = topAt(x), b0 = botAt(x), row = (v) => Math.round(HZ + v * k) // the row something is on in this column, if at the near end it's v rows below our eye
    for (let y = t0; y <= b0; y++) {
      let c = P.back3
      if (inside(x, 29, 57)) c = y === row(-8) ? P.backS : y > row(-8) && y <= row(9) ? P.back1 : y === row(9) + 1 ? P.backD : c // the housing: lit along its top, a shadow under it
      if (y === row(-4) && inside(x, 34, 52) && x % 2 === 0) c = P.backD // vents
      if (inside(x, 38, 47) && y >= row(1) && y <= row(7)) c = y === row(1) ? P.backL : P.backD // the plate
      if (inside(x, 48, 56) && (y === row(14) || y === row(14) + 1)) c = P.bay // the ports
      if (inside(x, 41, 45) && y === row(-12)) c = P.badge
      if (y === t0) c = P.backS
      else if (x === MF || y === b0) c = P.backD
      put(x, y, c)
    }
  }
  for (let e = 1; e <= 3; e++) for (let y = topAt(MN) + (e === 3 ? 1 : 0); y <= botAt(MN) - (e === 3 ? 1 : 0); y++) put(MN + e, y, e === 1 ? P.backT : P.labelD) // the edge of its near end
  for (let x = COL; x < COL + 6; x++) for (let y = Math.round(HZ + 3 * kAt(x)); y <= F0; y++) put(x, y, x === COL ? P.backD : x === COL + 5 ? P.stand : P.hinge) // the column: dark, with its right side lit
  rect(COL + 2, 73, COL + 3, 75, P.bay) // the hole in it

  // The laptop, in front of him, from behind. Its lid is 47 dots by 30 with its top corners rounded; we're on
  // its unlit side: it's a mid grey,
  // a tone darker over its lower third, with one light row along its top edge and a darker left edge, and, by
  // day, the apple in the middle of it. Under the lid, a dark hinge nearly its whole width, and then the
  // back edge of the base, no wider than the lid: a light row over a dark one. At night the lid is a dark shape
  // against him with light spilling over its top edge.
  const LX = 83, LY = 55, LW = 47, LH = 30
  const dusk = (c) => (night ? [c[0] * 0.3, c[1] * 0.32, c[2] * 0.4] : c) // at night we're looking at its unlit side
  part = 2
  if (night) rect(LX - 1, LY + LH + 3, LX + LW, LY + LH + 3, P.woodS) // a line of shadow where it sits on the desk, at night; by day it throws a cast shadow
  part = 4
  for (let y = 0; y < LH; y++) {
    for (let x = 0; x < LW; x++) {
      const in1 = Math.min(x, LW - 1 - x)
      if (in1 + y < 2) continue // the rounded corners
      if (y === 0 || in1 + y === 2) put(LX + x, LY + y, night ? [96, 106, 132] : P.lidL)
      else put(LX + x, LY + y, dusk(x === 0 ? P.lidD : y >= LH - 10 ? P.lidB : P.lid))
    }
  }
  if (!night) ['....#..', '...#...', '.##.##.', '#######', '######.', '######.', '#######', '.##.##.'].forEach((line, j) => [...line].forEach((ch, i) => ch === '#' && put(LX + 20 + i, LY + 10 + j, P.mark))) // the apple on a MacBook's lid, by day; at night it's lost in the dark
  for (let x = 0; x < LW; x++) {
    put(LX + x, LY + LH, dusk(inside(x, 3, LW - 4) ? P.hingeD : P.base)) // the hinge
    put(LX + x, LY + LH + 1, dusk(P.base)) // the back edge of the base
    put(LX + x, LY + LH + 2, dusk(P.baseD))
  }
  for (const { at, art, ink } of STICKERS) {
    const on = (i, j) => art[j]?.[i] && art[j][i] !== '.'
    // dimmer at night, but the brightest things on the lid: they're what the picture is about
    const tone = (h) => (night ? dim(hex(h)).map((v) => Math.min(255, v * 1.45)) : hex(h))
    for (let j = 0; j <= art.length; j++) for (let i = 0; i < art[0].length; i++) {
      if (on(i, j)) put(LX + at[0] + i, LY + at[1] + j, tone(ink[art[j][i]]))
      else if (on(i, j - 1) && !night) put(LX + at[0] + i, LY + at[1] + j, P.lidD) // its shadow on the lid, under its bottom edge
    }
  }

  // Things on the desk. They're part 8. At night each has a row of shadow on the wood under it, a little to our left.
  part = 8
  const shadow = (x0, x1, y) => { part = 2; if (night) rect(x0, y, x1, y, P.woodS); part = 8 } // at night only: by day things throw cast shadows
  // Books, at the left, near the front edge of the desk, against the side of the picture's frame: a row of them
  // standing with their spines towards us, the first upright against the frame and each one after leaning further over onto the last, like dominoes
  // going down. Each is three or four dots thick, a different colour, with a paler band near its top and a lighter
  // left edge.
  const BK = -1, BY = DESK_NEAR - 2 // the column the row starts at, and the row they stand on
  ;[[1, 17, 4, P.bk1, 0], [5, 16, 3, P.bk2, 0], [8, 17, 4, P.bk4, 0.12], [13, 16, 3, P.bk5, 0.3], [18, 17, 4, P.bk6, 0.5], [25, 15, 3, P.bk1, 0.75]].forEach(([x, h, w, c, lean]) => {
    for (let k = 0; k < h; k++) for (let i = 0; i < w; i++) put(BK + x + i - Math.round(k * lean), BY - k, k === h - 3 || k === h - 4 ? P.bkP : i === 0 ? mixc(c, [255, 255, 255], 0.3) : i === w - 1 ? mixc(c, [0, 0, 0], 0.3) : c)
  })
  shadow(BK, BK + 27, BY + 1)
  // A lamp, at the right end, in the back corner: a base, a long jointed arm up and back over the desk, and a shade
  // that widens downwards. It's off by day and on at night.
  const LAMP = [154, DESK_FAR + 10], SHADE = [158, 50] // the middle of the pool of light it throws on the desk; the top of its shade
  rect(164, DESK_FAR + 3, 173, DESK_FAR + 4, P.lampB); rect(164, DESK_FAR + 3, 173, DESK_FAR + 3, P.lampL)
  shadow(163, 171, DESK_FAR + 5)
  for (let k = 0; k <= 26; k++) rect(169 + Math.round(k * 0.23), DESK_FAR + 2 - k, 170 + Math.round(k * 0.23), DESK_FAR + 2 - k, P.lampB) // the lower arm
  for (let k = 0; k <= 16; k++) rect(175 - k, SHADE[1] + 1 - Math.round(k * 0.18), 175 - k, SHADE[1] + 2 - Math.round(k * 0.18), P.lampB) // the upper arm
  rect(174, SHADE[1] + 1, 176, SHADE[1] + 3, P.lampL) // the joint
  for (let r = 0; r < 6; r++) rect(SHADE[0] - 1 - r, SHADE[1] + r, SHADE[0] + 1 + r, SHADE[1] + r, r === 5 ? (night ? [224, 168, 80] : P.lampL) : P.lampB) // the shade
  if (night) rect(SHADE[0] - 3, SHADE[1] + 6, SHADE[0] + 3, SHADE[1] + 6, [255, 214, 120]) // the light in it, on at night only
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
    for (const dx of [0, 1]) if (![1, 4].includes(what[y * SW + x + dx])) g[y * SW + x + dx] = night ? [202, 163, 106, 255 * (1 - p) * 0.7] : [...mixc(g[y * SW + x + dx] ?? WALL, [255, 255, 255], (1 - p) * 0.8), 255]
  }

  // The leads, drawn last because each lies in front of what it crosses. The monitor's two drop out of its ports,
  // cross to the stand and go through the hole in it. They come out at the foot and part: the power lead goes over the
  // near edge and down the front of the desk; the video lead lies along the desk, behind the controller, round to a
  // plug in the side of the laptop. The laptop's charger, the pale one, with a light on its plug, drops from its other
  // side straight over the near edge and down the front.
  const CX = LX + LW, CY = LY + LH + 1 // the charger's plug: its column and its top row
  rect(LX - 2, LY + LH + 1, LX - 1, LY + LH + 2, P.plug)
  rect(CX, CY, CX + 1, CY + 1, P.plug); put(CX, CY, P.led)
  part = 7
  cable([[50, 61], [50, 71], [48, 74], [COL + 3, 74]], lead)
  cable([[36, 88], [36, DESK_NEAR - 2], [37, DESK_NEAR], [37, DESK_LIP + 3], [36, DESK_LIP + 8], [34, SH - 1]], lead)
  cable([[55, 86], [62, 88], [72, 89], [LX - 6, 89], [LX - 3, LY + LH + 2]], lead)
  cable([[CX + 1, CY + 2], [CX + 2, CY + 5], [CX + 2, DESK_NEAR], [CX + 2, DESK_LIP + 3], [CX + 1, DESK_LIP + 8], [CX - 1, SH - 1]], cord)

  return { g, what, mx: LX + LW / 2, lidTop: LY, monEdge: MN + 3, monMid: HZ + 4, monX: (MN + MF) / 2, lamp: LAMP }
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
//  - The lamp on the desk is the one warm light: a pool on the wood under its shade that fades out smoothly, and a
//    faint glow on the wall behind it.
function scene(theme, t) {
  const { g, what, mx, lidTop, monEdge, monMid, monX, lamp, shade } = draw(theme, t, true)
  if (theme !== 'night') {
    // By day the light is the window, behind him on our right, so things on the desk throw short shadows towards us
    // and to our left: three rows of darker wood, fading.
    const stands = (x, y) => x < SW && [3, 4, 8].includes(what[y * SW + x])
    for (let y = DESK_FAR + 1; y <= DESK_NEAR; y++) for (let x = 0; x < SW; x++) {
      const d = g[y * SW + x], k = what[y * SW + x] !== 2 ? 1 : stands(x + 1, y - 1) ? 0.72 : stands(x + 2, y - 2) ? 0.8 : stands(x + 3, y - 3) ? 0.88 : 1
      if (k < 1) for (let c = 0; c < 3; c++) d[c] *= k
    }
    return g
  }
  const day = draw('day', t).g, COOL = [0.82, 0.89, 1] // the colour of the screens' light
  const fall = (x, y, sx, sy, r) => 1 / (1 + ((x - sx) ** 2 + (y - sy) ** 2) / (r * r))
  const him = (x, y) => x >= 0 && x < SW && y >= 0 && y < SH && what[y * SW + x] === 1
  for (let y = 0; y < SH; y++) for (let x = 0; x < SW; x++) {
    const i = y * SW + x, w = what[i]
    let k = 0
    const own = g[i] && ((g[i][0] > 215 && g[i][2] < 140) || (g[i][2] > 200 && g[i][0] < 120)) // a light of its own: the lamp's bulb and rim, the controller's strip
    if ((w === 2 || w === 3 || w === 8) && g[i] && !own) for (let c = 0; c < 3; c++) g[i][c] *= w === 3 ? 0.8 : w === 8 ? 0.7 : 0.5 // the room is dark: the desk and the monitor's back start darker than the drawing has them
    const lens = w === 1 && g[i][4] // his lenses and his headphones are drawn in their night colours already: they keep them
    if (lens) k = 0
    else if (w === 1) k = Math.min(1, 1.25 * fall(x, y, mx, lidTop - 14, 20) * (y < 20 ? 0.35 + 0.65 * sm((y - 8) / 12) : 1) + (x < mx + 6 ? 0.5 * fall(x, y, monEdge + 6, monMid, 18) : 0))
    else if ((w === 2 || w === 7 || w === 8) && y <= DESK_NEAR) k = (0.55 * Math.exp(-(((x - mx) / 34) ** 2) - ((y - DESK_FAR - 2) / 5) ** 2) + 0.45 * Math.exp(-(((x - monX) / 24) ** 2) - ((y - DESK_FAR - 3) / 5) ** 2)) * (w === 7 ? 0.5 : 1)
    else if (!g[i] && y < DESK_FAR) {
      // the wall: lit, except where he stands between it and the screens
      const shade = [[0, 5], [-3, 4], [3, 4], [0, 9], [-5, 7], [5, 7]].filter(([dx, dy]) => him(x + dx, y + dy)).length / 6
      const a = 44 * Math.exp(-(((x - mx) / 54) ** 2) - ((y - 44) / 34) ** 2) * (1 - 0.85 * shade)
      if (a > 3) g[i] = [150, 178, 255, a]
      const glow = 34 * Math.exp(-(((x - shade[0]) / 15) ** 2) - ((y - shade[1] - 9) / 10) ** 2) // the lamp's light on the wall behind it, faint
      if (glow > 3) g[i] = glow > a ? [255, 206, 130, glow] : g[i]
      continue
    }
    if (k > 0.01 && g[i] && day[i]) for (let c = 0; c < 3; c++) g[i][c] += (day[i][c] * COOL[c] - g[i][c]) * k
    // the lamp: a warm pool on the desk under its shade, and on what stands in it
    // brightest under the shade and fading out smoothly every way, further along the desk than across it
    const warm = ![2, 7, 8].includes(w) || own ? 0 : 0.9 * Math.exp(-(((x - lamp[0]) / 21) ** 2) - ((y - lamp[1]) / 7.5) ** 2)
    if (warm > 0.01 && g[i] && day[i]) for (let c = 0; c < 3; c++) g[i][c] += (day[i][c] * [1, 0.86, 0.62][c] - g[i][c]) * warm
  }
  return g
}
if (typeof module !== 'undefined') module.exports = { scene, SW, SH }
