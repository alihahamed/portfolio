// The figure: a bust 88 dots wide and 75 tall. `figure(theme, t)` returns it as a grid of RGBA, row by row.
const FW = 88, FH = 75, FCX = 44
const hex = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)]
const ell = (x, y, cx, cy, rx, ry) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1
const sup = (x, y, rx, ry, n) => Math.abs(x / rx) ** n + Math.abs(y / ry) ** n <= 1
function seg(x, y, ax, ay, bx, by, r0, r1 = r0) {
  const dx = bx - ax, dy = by - ay
  const t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1e-9)))
  return (x - ax - t * dx) ** 2 + (y - ay - t * dy) ** 2 <= (r0 + (r1 - r0) * t) ** 2
}
function seg2(x, y, ax, ay, bx, by, r0, r1) {
  const dx = bx - ax, dy = by - ay
  const t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy)))
  const d = Math.hypot(x - ax - t * dx, y - ay - t * dy), r = r0 + (r1 - r0) * t
  return [d <= r, d / r]
}
const hash = (x, y) => {
  let n = (Math.imul(x, 374761393) + Math.imul(y, 668265263)) | 0
  n = Math.imul(n ^ (n >>> 13), 1274126177)
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296
}
const DAY = Object.fromEntries(Object.entries({
  hood: '#4b4c57', hoodL: '#9c9eae', hoodD: '#1d1e24', rim: '#484953', rimL: '#777885', deep: '#17171a', string: '#a5a39c', stringD: '#6f6d68',
  skin: '#e8ba9d', skinL: '#f5d2b9', skinD: '#cb997c', neck: '#a87761', lip: '#8e4640', mouth: '#3f191c', tongue: '#e0777a',
  hp: '#101114', hpL: '#7d818d', hpD: '#0b0c0e', hpP: '#6a6e7a', hair: '#1e1a1d', hairL: '#4c3f45', lens: '#141519', glint: '#737a8a', desk: '#dcc7a6',
}).map(([k, v]) => [k, hex(v)]))
const dim = ([r, g, b]) => {
  const l = r * 0.3 + g * 0.59 + b * 0.11, lift = Math.max(0, 1 - l / 100), k = 0.56
  return [r * k + (l * k - r * k) * 0.2 + 24 * lift, g * k + (l * k - g * k) * 0.2 + 26 * lift, b * k + (l * k - b * k) * 0.2 + 36 * lift]
}
const NIGHT = { ...Object.fromEntries(Object.entries(DAY).map(([k, v]) => [k, dim(v)])), lens: [10, 11, 16], glint: hex('#7f97dd') }
const GLOW = [150, 178, 255]

// how far his hair comes down under the hood, column by column
const HAIR = [0, 1, 0, 2, 1, 0, 2, 1, 0, 1, 2, 0, 1, 2, 0, 1, 0]
const mixc = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]
const SHADOW = [40, 29, 29] // what the hood's shade takes his face towards: dark and warm, not black
const GLARE = [205, 220, 255] // light on his lenses

// Cloth is one colour in more or less light: -1 in shade, 0 as it is, 1 lit. The light comes from the upper left,
// so on anything round the upper left is lit and the lower right is in shade.
const sm = (x) => { const t = Math.max(0, Math.min(1, x)); return t * t * (3 - 2 * t) }
// It's drawn in four flat tones, in big areas: lit, plain, shaded, and dark for what's right out of the light.
const cloth = (t) => {
  const q = t >= 0.3 ? 0.6 : t <= -1 ? -1.3 : t <= -0.3 ? -0.62 : 0
  return q < 0 ? mixc(DAY.hood, DAY.hoodD, Math.min(1, -q)) : mixc(DAY.hood, DAY.hoodL, q)
}

// His head, by where on the sheet a dot is (u across from his middle, y down). Returns nothing, or `{ t }` for cloth
// in that much light, or `{ c }` for a colour. The hood is a dome, dark over the top where it faces away from his
// screen and lighter as it comes down and round to the front; a thick rim round the opening, lit along its lower
// half; and inside the rim its lining, the darkest thing on him, with his face set back in it. His face is short and
// round and the hood shades it from the top. `tilt` is how far his head is bowed, 0 (up, at you) to 1 (down, at his
// screen): bowed, more of the top of the hood shows, the opening sits lower and is shorter, and his glasses, nose and
// mouth crowd down towards his chin, where the light is. Lifted, the brim's shade comes further down his face, so you
// see less of him, not more. `mouth` is his expression; `flash` is the moment his lenses catch the light as he looks up.
// The hood's outline. It's loose, but loose means slack at the bottom, not size: it sits close over his skull, widens
// all the way down to his jaw, where it's widest, and from there spills onto his shoulders. Its crown hangs a little to
// one side, because nothing about a person is the same both sides. Half its width on each row:
const HOOD = 12.2
const hoodHalf = (y) => (y < 12 || y > 40 ? -1 : y < 30 ? Math.max(5.5, HOOD * (1 - ((30 - y) / 19) ** 2.4) ** (1 / 2.4)) : HOOD - 1.7 * sm((y - 30) / 6)) // it draws in a little under his jaw
const FRINGE = [0, 1, 0, 1, 1, 0, 1, 0, 0, 1, 1, 0, 1, 1, 0, 1, 0] // how far his hair comes down, column by column

// His head, by where on the sheet a dot is (u across from his middle, y down). Returns nothing, `{ t }` for cloth in
// that much light, or `{ c }` for a colour. `tilt` is how far his head is bowed, 0 (up, at you) to 1 (down, at his
// screen) and a little past it when he nods: the hood stays where it is and his face moves in it, so the more he's
// bowed the more hood shows over the top, the lower and shorter the opening, and the closer his glasses, nose and
// mouth crowd to his chin. `mouth` is his expression; `flash` is the time, for the code that scrolls up his lenses.
function head(u, y, night, tilt, mouth, flash, turn = 0) {
  const P = DAY, T = (n) => Math.round(n * tilt)
  const inHood = (uu, yy) => Math.abs(uu + (yy < 17 ? (17 - yy) * 0.14 : 0)) <= hoodHalf(yy)
  // His headphones, over the hood, black, darker than the cloth. A cup flat against each side, level with his
  // glasses: a dark face with a lighter edge all round it so it reads as a cup and not a lump in the hood, and a
  // cushion where it presses in. A thin band follows the hood up over his crown, thickening into an arm where it
  // comes down to each cup. At night they keep their own colours: the face of each cup a grey that shows on the dark page,
  // so the cup reads as solid and not as a gap between the hood and an outline.
  {
    const hp = night ? { m: [60, 64, 77], l: [143, 155, 182], pad: [40, 43, 54], band: [60, 64, 77] } : { m: P.hp, l: P.hpL, pad: P.hpP, band: P.hpD }
    // A cup: twelve rows tall, standing four dots out past the hood, its corners off. Where it presses on the hood,
    // a cushion. By day it's solid black with a small highlight, black outermost so it shows against the wall; at
    // night it's a solid grey with its outer edge lit.
    const out = Math.abs(u) - hoodHalf(y), end = y < 19.5 || y > 28.5, deep = end ? 3.2 : 4.2
    if (y >= 18.5 && y <= 29.5 && out > -1.2 && out <= deep) {
      const lit = night ? end || out > deep - 1 : out > 1.2 && out <= 3.2 && y >= 20.5 && y <= 24.5
      return { c: out <= 0.2 ? hp.pad : lit ? hp.l : hp.m, raw: 1 }
    }
    // The band: two dots thick, lying on the hood from one cup over his crown to the other. By day a short
    // highlight on it at the crown; at night its whole outer edge is lit.
    const s1 = Math.sign(u) || 1, near = (d) => inHood(u - s1 * d, y) || inHood(u, y + d) || inHood(u - s1 * d * 0.7, y + d * 0.7)
    if (y < 19 && !inHood(u, y) && near(2.2)) return { c: !near(1.2) && (night || (u >= -6 && u <= -1 && y < 15)) ? hp.l : hp.band, raw: 1 }
  }
  if (!inHood(u, y)) return null
  // The opening isn't a hole: it's an arch over his brow, sides that hang straight, and below his chin the two edges
  // running in to meet in a V on his chest, where the strings come out. `grow` is the same shape that much bigger.
  // When his head is turned, the opening and his face go that many dots that way together, so no gap of dark lining
  // opens beside his face; and his glasses, nose and mouth go one dot further across his face, as they do on a head
  // seen partly from the side.
  u -= turn
  let a = Math.abs(u)
  const oc = 25 + 2 * tilt, ory = 9.8 - 1.3 * tilt
  const openHalf = (grow) => {
    const k = y < oc ? (oc - y) / (ory + grow) : (y - oc) / (ory + 3.5 + grow)
    return k >= 1 ? -1 : (8.4 + grow) * (y < oc ? Math.sqrt(1 - k * k) : 1 - k ** 2.2)
  }
  if (a > openHalf(0)) {
    let t = (-u * 0.55 - (y - 22) * 0.35) / 9 // round, lit from the upper left
    if (a <= openHalf(1.9)) return { t: t + 0.4 } // the rolled edge of the opening stands proud, so a step lighter
    const above = oc - ory - 1.9 - y // rows above the rolled edge: the brim folds forward there, and under the fold is shade
    if (above >= 0 && above < 2.5 && a < 9.5 - above) t -= 0.6
    return { t }
  }
  const far = Math.sign(turn)
  u -= far; a = Math.abs(u)
  const v = y - 24 - 2 * tilt, ry = 9.3 - 1.1 * tilt, m = 28 + T(2), g0 = 19 + T(3) // his mouth's row; the top row of his glasses
  if (!sup(u + far, v, 7, ry, 2.5)) return { t: -1.3 } // the lining, right out of the light
  let c
  if (y < g0 - 2.5 + FRINGE[Math.max(0, Math.min(16, u + 8))]) c = (u * 3 + y) % 7 === 0 ? P.hairL : P.hair
  else if (u === 0 && y === g0 + 5) c = P.skinL
  else if (a <= 1 && y === g0 + 6) c = P.skinD // under his nose
  // his mouth, dark: a line five dots wide when it's set; the same with both ends turned up, seven wide, for a
  // smile; a round hole three by two when he's mouthing along
  else if (mouth === 'sing' ? (y === m || y === m + 1) && a <= 1 : y === m && a <= 2) c = mouth === 'sing' ? P.mouth : P.lip
  else if (mouth === 'smile' && y === m - 1 && a === 3) c = P.lip
  else if (mouth === 'smile' && y === m + 1 && a <= 1) c = P.skinD
  else if (!sup(u + far, v, 6, ry - 0.9, 2.5)) c = P.skinD
  else c = P.skin
  // His beard: a thin moustache across his upper lip, down to the corners of his mouth, and a small goatee that's
  // only on his chin, five dots wide, with clear skin between it and his lower lip. Light stubble beside it and along
  // his jaw.
  if (c === P.skin || c === P.skinD) {
    if ((y === m - 1 && a <= 3) || (y >= m + 2 && a <= 2)) c = mixc(c, [52, 42, 40], 0.66)
    else if (y === m && a === 3) c = mixc(c, [52, 42, 40], 0.42)
    else if ((y >= m - 1 && a >= 3) || y >= m + 2) c = mixc(c, [92, 78, 72], 0.24)
  }
  // the hood's shade over his face: deepest at his brow, fading all the way down and gone by his mouth; and a little
  // down each side
  c = mixc(c, SHADOW, Math.min(0.8, sm((g0 + 8.5 - y) / 10) * 0.64 + (u / 7.6) ** 2 * 0.2))
  // his glasses: thin black frames, each six dots across and four down with the bottom corners off, joined over his
  // nose. Light washes over the glass, with one bright dot at its upper left; when he looks up they flare, and
  // that's all you see of his eyes.
  const gy = y - g0, lx = a - 1
  if (gy >= 0 && gy <= 3 && lx >= 0 && lx <= 5) {
    if (gy === 3 && (lx === 0 || lx === 5)) return { c, skin: 1 }
    if (gy === 0 || gy === 3 || lx === 0 || lx === 5) return { c: P.lens }
    // Code going up his lenses, the reflection of what he's writing: each row of the glass is a line of it, a few
    // dots long, and the lines climb. `flash` is the time, in seconds.
    const col = u < 0 ? 4 - lx : lx - 1, line = Math.floor(flash * 1.2) + gy // 0 to 3 from the left of the lens; which line is on this row now
    const on = col < 1 + Math.floor(hash(line, u < 0 ? 5 : 9) * 4) && hash(line * 7 + col, 3) > 0.2
    // At night the whole pane is lit by his screen, with the code a little brighter on it; two bright dots alone on a
    // dark face would read as eyes.
    if (on) return { c: night ? [86, 104, 156] : mixc(c, [255, 255, 255], 0.42), raw: 1 }
    return { c: night ? [42, 52, 84] : mixc(c, [232, 234, 240], 0.2), raw: 1 }
  }
  if (gy === 1 && a === 0) return { c: P.lens }
  return { c, skin: 1 }
}

// What he's doing at time t: nodding on the beat, leaning one way for a beat and the other for the next, a shoulder
// dipping with it, hands going on the keys, and his mouth: mostly set, now and then mouthing along to the song or
// smiling at something. He never looks up; he looks at his laptop, and now and then across at the monitor.
const FRAME = 0.14
const MOODS = ['set', 'set', 'sing', 'set', 'smile', 'set', 'sing', 'smile']
function state(t) {
  const fr = Math.floor(t / FRAME), k = fr % 8, mood = MOODS[Math.floor(t / 3.4) % MOODS.length]
  return {
    nod: [1, 1, 0, 0, 1, 1, 0, 0][k],
    lean: [-1, -1, -1, 0, 1, 1, 1, 0][k],
    shL: [1, 1, 0, 0, 0, 0, 0, 0][k],
    shR: [0, 0, 0, 0, 1, 1, 0, 0][k],
    handL: hash(fr, 1) < 0.45 ? 1 : 0,
    handR: hash(fr, 2) < 0.45 ? 1 : 0,
    tilt: 1,
    turn: t % 10 > 6.8 && t % 10 < 9.4 ? 3 : 0, // how far his head is turned: 0 at the laptop in front of him, and now and then 3, across at the monitor
    mouth: mood === 'sing' && k % 4 >= 2 ? 'set' : mood,
  }
}

const LIFT = 3 // how far his head sits up off his shoulders: less and he slouches
const REST = 1 // his head sits a little to one side
const DROP = 2 // and one shoulder a little lower than the other
function figure(theme, t, pose = {}) {
  const night = theme === 'night', P = night ? NIGHT : DAY, st = { ...state(t), ...pose }
  const g = new Array(FW * FH).fill(null)
  const rise = LIFT // his head sits this far up off his shoulders
  for (let Y = 0; Y < 72; Y++) for (let x = 0; x < FW; x++) {
    const u = x - FCX, a = Math.abs(u), sd = u < 0 ? st.shL : st.shR + DROP, tap = u < 0 ? st.handL : st.handR
    let cl = null, c = null // cloth in some light, or a colour
    // His body is one garment, so it's one outline and one light. The outline leaves the hood and runs out over his
    // shoulder, quickly at first and then less and less, straight into the outside of his sleeve and on down to an
    // elbow on the desk, with no step where the arm begins. A slot of page shows between each sleeve and his side,
    // from under the armpit down to his forearm, which lies in along the desk from the elbow, thinning to the cuff.
    const R = Y - sd, left = u < 0 // the row, with that shoulder dipped; and which side of him this is
    const outer = (R < 32 ? -1 : R < 37 ? 10 + (R - 32) * 2 : R < 44 ? 20 + (R - 37) : R < 48 ? 27 + (R - 44) * 0.5 : 29 + (R - 48) * 0.25) - Math.max(0, Y - 67) ** 2 * 0.3
    const top = R - (a <= 20 ? 32 + Math.max(0, a - 10) / 2 : a <= 27 ? 37 + (a - 20) : a <= 29 ? 44 + (a - 27) * 2 : 48 + (a - 29) * 4) // rows down from the top of him, in this column
    const edge = outer - a // dots in from the outside of him
    const side = 17 + Math.max(0, Y - 50) * 0.05, inner = outer - 10.5 // the side of his body; the inside of his sleeve
    const foreTop = 66 - (a - 12) * 0.22 - tap * 0.5 // the top of his forearm, in this column
    const fore = Y >= foreTop && a >= 11.5
    const slot = Y >= (left ? 50 : 52) && a > side && a < inner && !fore
    if (a <= outer && !slot) {
      // The light is on his upper left, across the whole of him. So, in one piece: lit over his left shoulder and down
      // the outside of that sleeve; plain across the rest of the sleeve and on over the left of his chest, with no
      // change where the arm begins; shaded right of his middle and on into the right sleeve; dark down its far edge.
      if (left) cl = (top < 3 && a > 9) || edge < 4 ? 0.6 : 0
      else cl = edge < 3 ? -1.3 : top < 2 && a > 9 ? 0 : u <= 3 ? 0 : -0.6
      if (left && Y >= 40 && Y <= 50 && a >= 12 && a <= 18 - (Y - 40) * 0.6) cl = 0.6 // the light comes a little way onto his chest
      if (a >= inner && a < inner + (Y < 50 ? (Y - 45) * 0.8 : 2) && Y >= 46 && a > 15 && !fore) cl = left ? -0.6 : -1.3 // under his arm
      if (a <= 13 && Y < 42 - rise - Math.abs(u - 2) * 0.5) cl = -1.3 // the hood's shadow on his chest, lowest between the strings
      if (fore) {
        // a forearm: lit along its top where that's an edge, shaded along the desk; its cuff dark
        const d = Y - foreTop
        cl = left ? (edge < 4 ? 0.6 : a <= inner + 1 && d < 2 ? 0.6 : Y >= 70 ? -0.6 : 0) : edge < 3 ? -1.3 : a <= inner + 1 && d < 1 ? 0.6 : Y >= 70 ? -1.3 : -0.6
      } else if (a < side && Y >= foreTop - 2) cl = left ? -0.6 : -1.3 // its shadow on his body
      else if (a >= inner && Y >= 50 && a - inner + (foreTop - Y) < 4.5) cl = -1.3 // the dark inside the bend of his elbow
    }
    // where the hood meets his shoulder there's no corner: the cloth sweeps out from under his jaw in a curve
    if (cl === null && a >= 10 && a <= 16 && R >= 30 && R <= 36 && (a - 16) ** 2 + (R - 30.5) ** 2 >= 27) cl = -u / 14 - 0.25
    // his hands on the keys, keyboard-width apart: a dark cuff round each wrist, the back of the hand lit, and the
    // gaps between his fingers along the front
    const hy = 68.6 - tap
    if (cl !== null && ell(a, Y, 9.2, hy - 1.2, 6, 4.3)) cl = -0.62
    if (ell(a, Y, 8, hy, 4.3, 2.9)) {
      cl = null
      c = Y >= hy + 0.9 && (a === 6 || a === 8 || a === 10) ? DAY.skinD : Y <= hy - 1.5 ? DAY.skinL : Y >= hy + 1.9 ? DAY.skinD : DAY.skin
    }
    // his head, sitting a little to one side and leaning further with the beat: each row slides a little further the
    // higher it is. A nod bows it a little more; it doesn't move the hood.
    const yh = Y + rise, uh = u - Math.round(((st.lean + REST) * Math.max(0, 40 - yh)) / 22) // (the hood stays put when he turns: only the opening and his face move in it, so nothing parts from his shoulders)
    const h = head(uh, yh, night, st.tilt + 0.35 * st.nod, st.mouth, t, st.turn)
    if (h) { cl = h.t ?? null; c = h.c ?? null }
    // the strings of his hood: out of the V under his chin and down his chest, one a little longer than the other,
    // each with a kink in it, swinging a dot behind his head as it leans
    {
      const top = 37 - rise, end = u < 0 ? 50 : 47, kink = u < 0 ? 45 : 43
      const sx = (u < 0 ? -3 : 3) + (Y >= kink ? (u < 0 ? -1 : 1) : 0) + Math.round((st.lean * Math.max(0, Y - top - 3)) / 9)
      if (Y >= top && Y <= end && u === sx) { cl = null; c = Y >= end - 1 ? DAY.stringD : DAY.string }
    }
    if (cl === null && !c) continue
    if (cl !== null) c = cloth(cl)
    if (cl !== null && st.deep) c = c.map((v) => v * 0.8) // by day, on the pale wall, his hoodie is a darker charcoal, so he has some weight
    // night is the same drawing with less light on it: the cloth kept a step up so he holds on the dark page
    if (night && !h?.raw) c = cl !== null ? dim(c).map((v) => v * 1.3) : h?.pop ? dim(c).map((v) => v * 1.25) : dim(c)
    g[Y * FW + x] = [...c, 255, h?.raw ? 1 : 0] // the fifth number marks what's drawn in its final colour: the scene's light leaves it alone
  }
  for (let x = 0; x < FW; x++) { g[72 * FW + x] = [...P.desk, 255]; g[73 * FW + x] = [...P.desk, 255] }
  return g
}

