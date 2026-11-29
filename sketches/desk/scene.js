// The desk scene, 180 dots by 96: him (figure.js), his laptop in front of him with its lid's back to us, and a
// monitor to one side, turned in towards him so we see its back at an angle. `scene(theme, t)` returns the grid as
// RGBA, row by row. Everything is lit from the upper left, like him.
const SW = 180, SH = 96
const FX = 62, FY = 6 // where his sheet sits in the scene: his middle is column 106
const DESK = 78 // the row where the far edge of the desk is; he's behind it, everything else is on it

const PAL = Object.fromEntries(Object.entries({
  wood: '#dcc7a6', woodL: '#eadbc1', woodD: '#b2977a', woodS: '#c4ab88',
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
  const g = new Array(SW * SH).fill(null)
  const put = (x, y, c, a = 255) => { x = Math.round(x); y = Math.round(y); if (x >= 0 && x < SW && y >= 0 && y < SH && c) g[y * SW + x] = [c[0], c[1], c[2], a] }
  const rect = (x0, y0, x1, y1, c) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) put(x, y, c) }
  // a cable: a run of dots through these points, curving between them
  const cable = (pts, c) => {
    for (let i = 0; i + 2 < pts.length; i += 2) for (let k = 0; k <= 60; k++) {
      const u = k / 60, [a, b, d] = [pts[i], pts[i + 1], pts[i + 2]]
      put((1 - u) ** 2 * a[0] + 2 * (1 - u) * u * b[0] + u * u * d[0], (1 - u) ** 2 * a[1] + 2 * (1 - u) * u * b[1] + u * u * d[1], c)
    }
  }

  // him
  const him = figure(theme, t)
  for (let y = 0; y < 72; y++) for (let x = 0; x < FW; x++) if (him[y * FW + x]) g[(y + FY) * SW + x + FX] = him[y * FW + x]

  // the desk: its top, catching light along the far edge, and its front
  for (let x = 0; x < SW; x++) {
    put(x, DESK, P.woodL)
    for (let y = DESK + 1; y <= 90; y++) put(x, y, P.wood)
    for (let y = 91; y <= 93; y++) put(x, y, P.woodD)
  }

  // its foot on the desk
  const power = MON.to(40.5, 23), video = MON.to(36, 23), nx = Math.round(MON.to(27, 17)[0])
  for (let y = 81; y <= 84; y++) for (let x = nx - (y === 81 ? 10 : y === 82 ? 12 : 13); x <= nx + (y === 81 ? 10 : y === 82 ? 12 : 13); x++) put(x, y, y === 81 ? P.footL : y === 84 ? P.neckD : P.foot)
  rect(nx - 12, 85, nx + 14, 85, P.woodS)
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
  rect(LX + 1, LY + LH + 2, LX + LW, LY + LH + 2, P.woodS) // its shadow on the desk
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
  cable([[LX + LW + 3, LY + LH + 1], [140, 88], [150, 85], [158, 82], [160, DESK]], P.wire) // and away over the back of the desk
  // at night his screens are the light: a little of it spills over the top of the lid and round the monitor's near edge
  if (night) {
    for (let x = LX + 1; x < LX + LW - 1; x++) for (let k = 1; k <= 2; k++) { const d = g[(LY - k) * SW + x]; if (d) for (let i = 0; i < 3; i++) d[i] += (GLOW[i] - d[i]) * (0.3 / k) }
    for (let y = 29; y <= 72; y++) if (!g[y * SW + 76]) put(76, y, GLOW, 40)
  }
  return g
}
if (typeof module !== 'undefined') module.exports = { scene, SW, SH }
