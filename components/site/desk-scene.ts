// The picture at the foot of the page (Desk.tsx): Ali at his desk, seen from the far side of it, 191 dots by 116.
// He's behind the desk, working on the laptop in the middle of it, whose lid has its back to us with the apple on it;
// a second monitor stands to our left, turned in towards him, so we see its back at an angle. `scene`
// returns the picture as a grid of dots, row by row, each `[red, green, blue, alpha]` or nothing. By day everything is
// lit from the upper right, where the window is. At night the light is his screens, and it's cast: you see it only
// where it lands.
export type Theme = 'day' | 'night'
type RGB = number[]
type Dots = (RGB | null)[]
// One dot of his head: cloth in that much light, or a colour; `raw` if the colour is final, whatever the light.
type Dot = { t?: number; c?: RGB; raw?: 1; skin?: 1 }
// The man: a bust 88 dots wide and 72 tall, in a hoodie with the hood up, glasses and headphones. `figure` returns
// him as a grid of dots, row by row.
const FW = 88, FCX = 44
const hex = (h: string): RGB => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)]
const ell = (x: number, y: number, cx: number, cy: number, rx: number, ry: number) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1
const sup = (x: number, y: number, rx: number, ry: number, n: number) => Math.abs(x / rx) ** n + Math.abs(y / ry) ** n <= 1
export const hash = (x: number, y: number) => {
  let n = (Math.imul(x, 374761393) + Math.imul(y, 668265263)) | 0
  n = Math.imul(n ^ (n >>> 13), 1274126177)
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296
}
const DAY = Object.fromEntries(Object.entries({
  hood: '#4b4c57', hoodL: '#9c9eae', hoodD: '#1d1e24', rim: '#484953', rimL: '#777885', deep: '#17171a', string: '#a5a39c', stringD: '#6f6d68',
  skin: '#e8ba9d', skinL: '#f5d2b9', skinD: '#cb997c', neck: '#a87761', lip: '#8e4640', mouth: '#3f191c', tongue: '#e0777a',
  hp: '#101114', hpL: '#7d818d', hpD: '#0b0c0e', hpP: '#6a6e7a', hair: '#1e1a1d', hairL: '#4c3f45', lens: '#141519', glint: '#737a8a', desk: '#dcc7a6',
}).map(([k, v]) => [k, hex(v)]))
const dim = ([r, g, b]: RGB): RGB => {
  const l = r * 0.3 + g * 0.59 + b * 0.11, lift = Math.max(0, 1 - l / 100), k = 0.56
  return [r * k + (l * k - r * k) * 0.2 + 24 * lift, g * k + (l * k - g * k) * 0.2 + 26 * lift, b * k + (l * k - b * k) * 0.2 + 36 * lift]
}
const mixc = (a: RGB, b: RGB, k: number): RGB => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]
const SHADOW = [40, 29, 29] // what the hood's shade takes his face towards: dark and warm, not black

// Cloth is one colour in more or less light: -1 in shade, 0 as it is, 1 lit. The light comes from the upper left,
// so on anything round the upper left is lit and the lower right is in shade.
const sm = (x: number) => { const t = Math.max(0, Math.min(1, x)); return t * t * (3 - 2 * t) }
// It's drawn in four flat tones, in big areas: lit, plain, shaded, and dark for what's right out of the light.
const cloth = (t: number) => {
  const q = t >= 0.3 ? 0.6 : t <= -1 ? -1.3 : t <= -0.3 ? -0.62 : 0
  return q < 0 ? mixc(DAY.hood, DAY.hoodD, Math.min(1, -q)) : mixc(DAY.hood, DAY.hoodL, q)
}

// The hood's outline. It's loose, but loose means slack at the bottom, not size: it sits close over his skull, widens
// all the way down to his jaw, where it's widest, and from there spills onto his shoulders. Its crown hangs a little to
// one side, because nothing about a person is the same both sides. Half its width on each row:
const HOOD = 12.2
const hoodHalf = (y: number) => (y < 12 || y > 40 ? -1 : y < 30 ? Math.max(5.5, HOOD * (1 - ((30 - y) / 19) ** 2.4) ** (1 / 2.4)) : HOOD - 1.7 * sm((y - 30) / 6)) // it draws in a little under his jaw
const FRINGE = [0, 1, 0, 1, 1, 0, 1, 0, 0, 1, 1, 0, 1, 1, 0, 1, 0] // how far his hair comes down, column by column

// His head, by where on the sheet a dot is (u across from his middle, y down). Returns nothing, `{ t }` for cloth in
// that much light, or `{ c }` for a colour. `tilt` is how far his head is bowed, 0 (up, at you) to 1 (down, at his
// screen) and a little past it when he nods: the hood stays where it is and his face moves in it, so the more he's
// bowed the more hood shows over the top, the lower and shorter the opening, and the closer his glasses, nose and
// mouth crowd to his chin. `mouth` is his expression; `flash` is the time, for the code that scrolls up his lenses.
function head(u: number, y: number, night: boolean, tilt: number, mouth: string, flash: number, turn = 0): Dot | null {
  const P = DAY, T = (n: number) => Math.round(n * tilt)
  const inHood = (uu: number, yy: number) => Math.abs(uu + (yy < 17 ? (17 - yy) * 0.14 : 0)) <= hoodHalf(yy)
  // His headphones, over the hood: a cup flat against each side, level with his glasses, twelve rows tall and
  // standing four dots out past the hood with its corners off, a cushion where it presses in, and a band two dots
  // thick over his crown from one cup to the other. They're black, and they have no outline: they're lit only where
  // a light could reach them. By day that's the window, behind him on the side u is negative: a thin highlight down
  // the outside of that cup and on that shoulder of the band. At night it's his screens: the bottom of each cup
  // catches the laptop's light from below, and the outside of the cup that faces the monitor catches the monitor's.
  {
    const hp = night ? { m: [60, 64, 77], l: [110, 120, 150], pad: [40, 43, 54], band: [70, 75, 92] } : { m: P.hp, l: P.hpL, pad: P.hpP, band: P.hpD }
    const out = Math.abs(u) - hoodHalf(y), end = y < 19.5 || y > 28.5, deep = end ? 3.2 : 4.2
    if (y >= 18.5 && y <= 29.5 && out > -1.2 && out <= deep) {
      const outer = out > deep - 1
      let c = out <= 0.2 ? hp.pad : hp.m
      if (night && out > 0.2 && y >= 26.5) c = [96, 106, 134] // the laptop's light
      else if (night ? u > 0 && outer && y >= 20.5 : u < 0 && outer && !end) c = hp.l // the monitor's, or the window's
      return { c, raw: 1 }
    }
    const s1 = Math.sign(u) || 1, near = (d: number) => inHood(u - s1 * d, y) || inHood(u, y + d) || inHood(u - s1 * d * 0.7, y + d * 0.7)
    if (y < 19 && !inHood(u, y) && near(2.2)) return { c: !night && !near(1.2) && u >= -6 && u <= -1 && y < 15 ? hp.l : hp.band, raw: 1 }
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
  const openHalf = (grow: number) => {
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
  let c: RGB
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
    if (on) return { c: night ? [86, 104, 156] : mixc(c, [255, 255, 255], 0.66), raw: 1 }
    return { c: night ? [42, 52, 84] : mixc(c, [226, 232, 242], 0.44), raw: 1 } // by day, clearly glass and not a dark bar across his eyes
  }
  if (gy === 1 && a === 0) return { c: P.lens }
  return { c, skin: 1 }
}

// What he's doing at time t: nodding on the beat, leaning one way for a beat and the other for the next, a shoulder
// dipping with it, hands going on the keys, and his mouth: mostly set, now and then mouthing along to the song or
// smiling at something. He never looks up; he looks at his laptop, and now and then across at the monitor.
export const FRAME = 0.14 // seconds between one pose and the next
const MOODS = ['set', 'set', 'sing', 'set', 'smile', 'set', 'sing', 'smile']
function state(t: number) {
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
function figure(theme: Theme, t: number, pose: Partial<ReturnType<typeof state>> & { deep?: boolean } = {}) {
  const night = theme === 'night', st = { ...state(t), ...pose }
  const g: Dots = new Array(FW * 72).fill(null)
  const rise = LIFT // his head sits this far up off his shoulders
  for (let Y = 0; Y < 72; Y++) for (let x = 0; x < FW; x++) {
    const u = x - FCX, a = Math.abs(u), sd = u < 0 ? st.shL : st.shR + DROP, tap = u < 0 ? st.handL : st.handR
    let cl: number | null = null, c: RGB | null = null // cloth in some light, or a colour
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
    let ink = cl !== null ? cloth(cl) : c!
    if (cl !== null && st.deep) ink = ink.map((v) => v * 0.9) // by day his hoodie is a slightly darker charcoal, so he has some weight against the wall
    // night is the same drawing with less light on it: the cloth kept a step up so he holds on the dark page
    if (night && !h?.raw) ink = cl !== null ? dim(ink).map((v) => v * 1.3) : dim(ink)
    g[Y * FW + x] = [...ink, 255, h?.raw ? 1 : 0] // the fifth number marks what's drawn in its final colour: the scene's light leaves it alone
  }
  return g
}

export const SW = 191, SH = 116
// The room was drawn 180 dots wide and the picture is now 191, the whole width between the page's rails: everything in
// it is placed OX columns in from the left, and the wall and the desk run on to both edges.
const OX = 6
const FX = 62 + OX, FY = 6 // where his sheet sits in the scene
export const HIM = FX + 44 // the column his middle is on: what a narrow screen's crop is centred on
const DESK_FAR = 76 // the far edge of the desk's top, by him: he's behind it, everything else is on it
const DESK_NEAR = 96 // the last row of the top, nearest us
const LAMP_AT = 57 // the row under the lamp's shade, where its beam starts
const DESK_LIP = 97 // the lip along the front edge; the front of the desk is every row below it

const PAL = Object.fromEntries(Object.entries({
  wood: '#a08263', woodF: '#b3936f', woodN: '#8d7157', woodL: '#d6b996', woodS: '#6b5644', lip: '#c8aa88', front: '#5f4b3b', cord: '#e4e5e9', sash: '#8a8d96', sill: '#8a8d96', sillT: '#e6e7ea', blind: '#ece8de', blindD: '#c9c4b6', potD: '#5a3a2c', leafD: '#2f5a33',
  rail: '#b3936f', railD: '#8d7157', hang: '#3a3c42', coat: '#66704e', coatL: '#8a956c', coatD: '#3f4631', coatS: '#566043', lining: '#d9792b', wall: '#fafaf9',
  rim: '#ffffff', glassW: '#7d8790', glassB: '#dcd8cc', tea: '#8a4a1c', teaL: '#b0652a', teaD: '#5e2f10', pad: '#f2f4f7', padD: '#c3c8d2', padG: '#9aa0ab', padK: '#24262c', lampB: '#2f3138', lampL: '#5c5f6b', bulb: '#f3ecd6',
  bkM: '#7d3340', bkO: '#c2913f', bkT: '#3f6f73', bkC: '#56627a', bkP: '#f1ede2', pot: '#b8683f', potL: '#d48d5e', potS: '#8a4a2c', leaf: '#3f8a4a', leafL: '#74b765',
  copper: '#b5652a', copperL: '#e59a55', copperS: '#7a3f1c', cap: '#7b7f8a', capL: '#b9bcc5',
  back1: '#555864', back2: '#393b44', back3: '#2d2f36', backT: '#9a9da8', backS: '#62656f', backL: '#5d606b', backD: '#212227', stand: '#8a8d98', standL: '#b4b7c0', standD: '#5c5f69', shell: '#5b5f6b', shellL: '#9296a3', shellD: '#23252b', bulge: '#42454f', bulgeL: '#787c89', bulgeD: '#17181c', jack: '#4ec07a', plate: '#202228', screw: '#a4a8b4', badge: '#b3b6c1',
  label: '#c3c6cf', labelD: '#6b6e79', bay: '#0b0c0f', usb: '#3b6fd6', hdmi: '#d8d9dd', neck: '#34363d', neckL: '#5c5f6b', neckD: '#1b1c21', foot: '#2a2c32', footL: '#6c6f7a',
  lid: '#b1b5bf', lid2: '#a4a8b2', lid3: '#979ba6', lidB: '#898d98', lidS: '#c8ccd3', lidL: '#eef0f3', lidD: '#6f737d', mark: '#f4f5f7', hinge: '#5f626c', hingeD: '#2b2d33', deck: '#c3c6cd', base: '#8d919b', baseD: '#5d616b',
  wire: '#3a3530', wireL: '#9a9da9', plug: '#17181c', led: '#f0a030',
}).map(([k, v]) => [k, hex(v)]))

// By day the picture is the one you see, not the thing the night's light is worked out from, and a few colours are
// pushed further apart for it: richer wood, a darker window frame against a brighter sill, darker glass, and more
// between the parts of the monitor's back. Night is untouched by these.
const SUNLIT = Object.fromEntries(Object.entries({
  wood: '#c39a6a', woodF: '#d2aa7a', woodN: '#b18a5b', woodL: '#ebd0a6', lip: '#e1be8d', front: '#94704c',
  sash: '#676a75', sill: '#676a75', sillT: '#f6f5f1', blind: '#f4f0e6', blindD: '#b9b3a3', glassW: '#515b66', glassB: '#eeeae0',
  back1: '#666975', backS: '#9396a1', backL: '#8a8d98', stand: '#a3a6b0', lampB: '#25272d', lampL: '#7a7d89',
}).map(([k, v]) => [k, hex(v)]))

const inside = (v: number, lo: number, hi: number) => v >= lo && v <= hi

// Everything in the scene as it would be drawn in that theme with no light cast on it. Returns the grid, what each dot
// is part of, and where the screens are. `final` is for the picture itself, not for working out the night's light.
function draw(theme: Theme, t: number, final = false) {
  const night = theme === 'night'
  const P = night ? Object.fromEntries(Object.entries(PAL).map(([k, v]) => [k, k === 'led' ? v : dim(v)])) : final ? { ...PAL, ...SUNLIT } : PAL
  const g: Dots = new Array(SW * SH).fill(null), what = new Uint8Array(SW * SH) // and what each dot is part of: 1 him, 2 the desk, 3 the monitor, 4 the laptop, 5 the window and the wall's things, 7 a lead, 8 a thing on the desk, 9 a flat thing on the desk, which throws no shadow
  let part = 0
  // By day the wall behind everything is a pale butter yellow, a little darker than the page, so the pale things in the
  // room (the window's sill and blind, steam, a glass's rim) show against it. It comes out of the page at the top the way
  // the sky goes into it: over the first FADE rows its dots fade in, scattered at first and then all of them.
  const FADE = 30
  const WALL = [246, 230, 198]
  if (!night) for (let y = 0; y < DESK_FAR; y++) for (let x = 0; x < SW; x++) if (hash(x * 5 + 1, y * 9 + 2) < 0.1 + (2.2 * y) / FADE) g[y * SW + x] = [...WALL, 255 * sm((y + 1) / FADE)]
  const put = (x: number, y: number, c: RGB, a = 255) => { x = Math.round(x) + OX; y = Math.round(y); if (x >= 0 && x < SW && y >= 0 && y < SH && c) { g[y * SW + x] = [c[0], c[1], c[2], a]; what[y * SW + x] = part } }
  const rect = (x0: number, y0: number, x1: number, y1: number, c: RGB) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) put(x, y, c) }
  // A cable: a run of dots, one dot thick, through every one of these points, curving smoothly from each to the next.
  // Where the curve would turn a square corner the corner dot is left out, so the run never thickens. Each dot is as
  // faint as the dot it lies on, so a lead fades out with the front of the desk at the bottom of the picture.
  const cable = (pts: number[][], c: RGB) => {
    const p = (i: number) => pts[Math.max(0, Math.min(pts.length - 1, i))], dots: number[][] = []
    for (let i = 0; i + 1 < pts.length; i++) for (let k = 0; k <= 200; k++) { // ponytail: 200 steps a stretch, enough while no two points are more than 100 dots apart
      const u = k / 200, [a, b, d, e] = [p(i - 1), p(i), p(i + 1), p(i + 2)]
      const at = [0, 1].map((j) => Math.round(0.5 * (2 * b[j] + (d[j] - a[j]) * u + (2 * a[j] - 5 * b[j] + 4 * d[j] - e[j]) * u * u + (3 * b[j] - a[j] - 3 * d[j] + e[j]) * u ** 3)))
      const last = dots[dots.length - 1], prev = dots[dots.length - 2]
      if (last && last[0] === at[0] && last[1] === at[1]) continue
      if (prev && Math.abs(prev[0] - at[0]) <= 1 && Math.abs(prev[1] - at[1]) <= 1) dots.pop()
      dots.push(at)
    }
    for (const [x, y] of dots) put(x, y, c, g[y * SW + x + OX]?.[3] ?? 255)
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
  const shadeOf = (c: RGB, k: number) => c.map((v) => v * k)
  for (let y = 0; y < WH; y++) for (let x = 0; x < WW; x++) {
    const gx = x - 3, gy = y - 3
    if (x < 2 || y < 2) { put(WX + x, WY + y, night ? [14, 16, 24] : shadeOf(WALL, 0.74)); continue } // the wall's thickness, in shade
    if (x >= WW - 1 || y >= WH - 1) { put(WX + x, WY + y, night ? [30, 33, 46] : [246, 244, 238]); continue } // and lit
    if (x === 2 || y === 2 || x === WW - 2 || y === WH - 2 || gx === 14 || gy === 11) { put(WX + x, WY + y, P.sash); continue } // the frame and its bars
    let c = night ? mixc([11, 18, 48], [22, 30, 56], gy / GH) : mixc(mixc([126, 195, 240], [221, 240, 252], gy / GH), [205, 208, 212], 0.06)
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
      c = night ? [9, 13, 30] : [124, 150, 178] // the rooftops: hazy by day, darker than the sky at night
      const lit = [[3, 2, 0], [9, 3, 1], [16, 4, 0], [23, 2, 2], [27, 3, 0]].find(([wx, up]) => wx === gx && gy === GH - up)
      if (night && lit && !(lit[2] && Math.floor(t / (5 + lit[2] * 3)) % 2)) c = [236, 186, 96] // windows lit over there; two of them go on and off
    }
    if (gx === 20 && gy >= GH - ROOF[20] - 4 && gy < GH - ROOF[20]) c = night ? [9, 13, 30] : [98, 124, 152] // an aerial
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
  // its front, the darkest, a slab 18 rows deep that runs off the bottom of the picture, which is the bottom of the
  // page: the page's last line and the dock sit on it (see Desk.tsx).
  for (let x = -OX; x < SW - OX; x++) {
    put(x, DESK_FAR, P.woodL)
    for (let y = DESK_FAR + 1; y <= DESK_NEAR; y++) put(x, y, y <= DESK_FAR + 5 ? P.woodF : y <= DESK_FAR + 13 ? P.wood : P.woodN)
    put(x, DESK_LIP, P.lip)
    for (let y = DESK_LIP + 1; y < SH; y++) put(x, y, P.front)
  }

  // The monitor, to our left, turned in towards him, so its outer end is further from us than its inner end. It's
  // drawn in perspective: our eye is level with his (row 30), so everything on the monitor shrinks towards a point far off
  // to the left on that row. Its top is level with our eye too, so its top edge is level and only its bottom edge rises
  // towards the far end. It's turned only gently: its near end is 40 dots tall and its far end 37. There's a clear gap
  // between it and his sleeve. We do see the edge of its near end, two dots of it, lit. On its back: a raised housing in a lighter
  // tone with its corners cut and two rows of vents, the plate the stand bolts to with a screw in each corner, a recess of
  // ports, a button, and a badge. The stand
  // is an upright column in the monitor's own dark metal, lit down its right side, with a hole through it for the
  // leads, standing on a flat plate of paler metal.
  part = 3
  const MN = 68, MF = 17, HZ = 30 // the columns of its near and far ends; the row our eye is level with
  const kAt = (x: number) => 1 - (0.07 * (MN - x)) / (MN - MF) // how big things are in this column, against the near end
  const topAt = (x: number) => Math.round(HZ + kAt(x)), botAt = (x: number) => Math.round(HZ + 40 * kAt(x))
  const COL = 40 // the left column of the stand's column, which is six dots wide
  const B = night ? { ...P, back1: P.back1.map((v) => v * 1.2), back2: P.back2.map((v) => v * 1.05), backS: P.backS.map((v) => v * 1.3), backL: P.backL.map((v) => v * 1.35), backD: P.backD.map((v) => v * 0.5) } : P // the housing at night stands out a little more from the panel it's on
  // The foot: a round plate lying flat on the desk, lit along its far edge, dark along its near one, and being flat it
  // throws no more shadow than a line under that.
  part = 9
  const onFoot = (x: number, y: number) => ell(x, y, COL + 2.5, 83, 12.6, 3.3)
  for (let y = 79; y <= 88; y++) for (let x = COL - 11; x <= COL + 16; x++) {
    const i = y * SW + x + OX, under = g[i]
    if (onFoot(x, y)) put(x, y, onFoot(x, y - 1) ? P.footL : P.standL)
    else if (onFoot(x, y - 1)) put(x, y, P.foot)
    else if (onFoot(x, y - 2) && under && what[i] === 2) g[i] = night ? [...P.woodS, 255] : [under[0] * 0.6, under[1] * 0.6, under[2] * 0.6, 255]
  }
  part = 3
  for (let x = MF; x <= MN; x++) {
    const k = kAt(x), t0 = topAt(x), b0 = botAt(x), row = (v: number) => Math.round(HZ + v * k) // the row something is on in this column, if at the near end it's v rows below our eye
    for (let y = t0; y <= b0; y++) {
      let c = P.back3
      const [h0, h1] = [row(9), row(31)] // the housing's top and bottom in this column
      if (inside(x, 26, 59) && inside(y, h0, h1)) {
        const corner = Math.min(x - 26, 59 - x) + Math.min(y - h0, h1 - y)
        if (corner >= 2) c = y === h0 ? B.backS : x >= 58 ? B.backL : x === 26 || y === h1 ? B.back2 : B.back1 // lit along its top and down its right side
      } else if (inside(x, 27, 58) && y === h1 + 1) c = B.backD // a shadow under it
      if ((y === 42 || y === 44) && inside(x, 31, 54) && x % 3 !== 0) c = B.backD // vents
      if (inside(x, COL - 3, COL + 8) && inside(y, 47, 56)) { // the plate
        const [px, py] = [Math.min(x - COL + 3, COL + 8 - x), Math.min(y - 47, 56 - y)]
        c = y === 47 ? B.backD : px === 1 && py === 1 ? B.backT : B.back2
      }
      if (inside(x, 50, 56) && inside(y, 56, 57)) c = y === 56 || x % 3 === 0 ? P.bay : x % 3 === 1 ? P.usb : P.hdmi // the ports, in their recess
      if (inside(x, 63, 64) && y === row(36)) c = P.bay // the button
      if (inside(x, 41, 45) && y === row(5)) c = P.badge
      if (y === t0) c = P.backS
      else if (x === MF || y === b0) c = P.backD
      put(x, y, c)
    }
  }
  for (let e = 1; e <= 2; e++) for (let y = topAt(MN) + (e === 2 ? 1 : 0); y <= botAt(MN) - (e === 2 ? 1 : 0); y++) put(MN + e, y, night ? (e === 1 ? P.backS : P.back1) : e === 1 ? P.backT : P.labelD) // the edge of its near end, which only the window lights
  for (let x = COL; x < COL + 6; x++) for (let y = Math.round(HZ + 20 * kAt(x)); y <= 84; y++) put(x, y, x === COL ? P.backD : x === COL + 5 ? P.backS : P.back3) // the column
  for (let x = COL - 1; x < COL + 5; x++) put(x, 85, P.standD) // its shadow on the foot
  rect(COL + 2, 73, COL + 3, 75, P.bay) // the hole in it, for the leads

  // The laptop, in front of him, from behind. Its lid leans back towards us, so it's wider at the top than at the
  // hinge, two dots each side, narrowing evenly. We look down on it, so the top of its thickness shows as a light
  // strip, and its left side, which faces us a little, in shade. Its back is brushed aluminium in four bands, lightest
  // at the top where it catches the window and darkening towards the hinge, with a sheen running diagonally across its
  // upper right by day, and the apple in the middle. Under the lid the hinge is a barrel, lit along its top, with the
  // back corners of the base's deck showing either side of it; then the back edge of the base, two rubber feet and its
  // shadow on the desk. At night we're on its unlit side, so all of it is dark, edges too; the screen's light shows
  // on him, just past its top and sides (see `scene`).
  const LX = 83, LY = 55, LW = 47, LH = 30
  const dusk = (c: RGB) => (night ? [c[0] * 0.3, c[1] * 0.32, c[2] * 0.4] : c) // at night we're looking at its unlit side
  const reach = (y: number) => Math.round(2 - (2 * y) / (LH - 1)) // how far the lid reaches past the hinge's width, each side, on this row
  part = 2
  rect(LX - 1, LY + LH + 4, LX + LW, LY + LH + 4, P.woodS) // its shadow on the desk
  part = 4
  const BANDS = [P.lid, P.lid2, P.lid3, P.lidB]
  for (let y = 0; y < LH; y++) {
    const r = reach(y)
    for (let x = -r; x < LW + r; x++) {
      const in1 = Math.min(x + r, LW - 1 + r - x)
      if (in1 + y < 2) continue // the rounded corners
      if (y === 0 || in1 + y === 2) put(LX + x, LY + y, night ? [56, 62, 80] : P.lidL) // the top of its thickness
      else if (night) put(LX + x, LY + y, dusk(BANDS[Math.min(3, Math.floor((y - 1) / 7.25))]))
      else if (x === -r) put(LX + x, LY + y, P.lidD) // its left side, in shade
      else put(LX + x, LY + y, y < LH - 8 && inside(x + y * 0.7, LW - 14, LW - 10) ? P.lidS : BANDS[Math.min(3, Math.floor((y - 1) / 7.25))])
    }
  }
  ;['...#.', '..#..', '##.##', '####.', '####.', '#####', '.#.#.'].forEach((line, j) => [...line].forEach((ch, i) => { if (ch === '#') put(LX + 21 + i, LY + 11 + j, night ? [92, 100, 124] : P.mark) })) // the apple, five dots wide, in the middle of the lid: white by day, a soft grey at night
  for (let x = 0; x < LW; x++) {
    const barrel = inside(x, 4, LW - 5)
    put(LX + x, LY + LH, dusk(barrel ? P.hinge : P.deck)) // the hinge, lit along its top, and the deck's corners beside it
    put(LX + x, LY + LH + 1, dusk(barrel ? P.hingeD : P.deck))
    put(LX + x, LY + LH + 2, dusk(P.base)) // the back edge of the base
    put(LX + x, LY + LH + 3, dusk(P.baseD))
    if (inside(x, 2, 5) || inside(x, LW - 6, LW - 3)) put(LX + x, LY + LH + 4, P.plug) // its feet
  }

  // Things on the desk. They're part 8. At night each has a row of shadow on the wood under it, a little to our left.
  part = 8
  const shadow = (x0: number, x1: number, y: number) => { part = 2; if (night) rect(x0, y, x1, y, P.woodS); part = 8 } // at night only: by day things throw cast shadows
  // The left end of the desk, so it isn't bare: three things kept together. In the back corner, a money plant in a
  // terracotta pot: a mound of heart-shaped leaves in three greens, dark between them, that climbs the wall and
  // reaches the monitor's far edge. Resting against the pot, a row of four books with their spines towards us, in
  // quiet colours (maroon, ochre, teal, slate), each with a paler band and a lit right edge: the first leans its top
  // on the pot's rim and each one after leans on the one before, a little further over. And just past the row, on its
  // own, a copper water bottle with a steel cap.
  for (let r = 0; r < 10; r++) for (let x = -3 + (r < 6 ? 1 : 2); x <= 7 - (r < 6 ? 1 : 2); x++) put(x, 76 + r, r === 0 ? P.potS : x >= 5 - (r < 6 ? 0 : 1) ? P.potL : x <= -1 ? P.potS : P.pot)
  rect(-3, 75, 7, 75, P.potL) // its rim
  shadow(-4, 5, 86)
  for (let y = 50; y <= 76; y++) for (let x = -6; x <= 18; x++) if (ell(x, y, 4, 65, 10.5, 12.5)) put(x, y, P.leafD)
  ;[[3, 52], [0, 55], [6, 55], [-3, 58], [3, 58], [9, 58], [-5, 61], [1, 61], [6, 61], [12, 61], [-4, 64], [2, 64], [8, 64], [14, 64], [-6, 67], [0, 67], [5, 67], [11, 67], [16, 67], [-5, 70], [1, 70], [7, 70], [13, 70], [-6, 73], [10, 74], [-5, 77], [-6, 81]].forEach(([cx, cy], n) => {
    const tone = hash(cx, cy) > 0.45 ? P.leaf : P.leafL
    // They stir: now and then a breath of air goes through, and the leaves it reaches shift a dot and back, the top
    // of the plant and the two hanging ends the most, the ones down by the pot not at all.
    const loose = cy > 75 ? 0.8 : (76 - cy) / 24, air = 0.5 + 0.5 * Math.sin(t * 0.23)
    const sway = Math.round(Math.sin(t * 0.7 + cy * 0.25 + cx * 0.1) * air * loose * 0.9)
    for (let dy = -1; dy <= 1; dy++) for (let dx = dy ? -1 : -2; dx <= (dy ? 0 : 1); dx++) put(cx + sway + dx, cy + dy, dy === 1 && n % 2 ? P.leaf : tone)
  })
  const BY = 88 // the row the books and the bottle stand on
  ;([[7, 16, 4, P.bkM, 0.12], [11, 14, 3, P.bkO, 0.15], [14, 15, 4, P.bkT, 0.18], [18, 13, 4, P.bkC, 0.2]] as [number, number, number, RGB, number][]).forEach(([x, h, w, c, lean]) => {
    for (let k = 0; k < h; k++) for (let i = 0; i < w; i++) put(x + i - Math.round(k * lean), BY - k, k === h - 3 || k === h - 4 ? P.bkP : i === w - 1 ? mixc(c, [255, 255, 255], 0.3) : i === 0 ? mixc(c, [0, 0, 0], 0.3) : c)
  })
  shadow(6, 20, BY + 1)
  // The bottle: squat, six dots wide, with a flat steel cap wider than its neck, a shoulder, and a round body with a
  // hammered band near its top and its foot, lit down its right.
  const BT = 23 // its left column
  rect(BT + 1, BY - 12, BT + 4, BY - 12, P.capL); rect(BT + 1, BY - 11, BT + 4, BY - 11, P.cap)
  rect(BT + 2, BY - 10, BT + 3, BY - 10, P.copperS)
  rect(BT + 1, BY - 9, BT + 4, BY - 9, P.copper); put(BT + 3, BY - 9, P.copperL)
  for (let y = BY - 8; y <= BY; y++) for (let i = 0; i < 6; i++) put(BT + i, y, y === BY - 7 || y === BY - 1 ? P.copperS : i === 4 ? P.copperL : i === 0 ? P.copperS : P.copper)
  shadow(BT - 1, BT + 4, BY + 1)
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
  // the top, with a white rim, grey walls, a thick base and dark tea. `tea` is the row the tea comes up to: 2 in
  // a full one, 7 for dregs. By night there have been more: a stack of three empties and two not quite finished. (They're in the day drawing the night's light is worked out from, too.)
  const glass = (x: number, y: number, tea: number) => {
    for (let r = 0; r < 9; r++) for (let c = r > 5 ? 1 : 0; c < (r > 5 ? 6 : 7); c++) {
      const wall = c === (r > 5 ? 1 : 0) || c === (r > 5 ? 5 : 6)
      put(x + c, y + r, r === 0 ? P.rim : r === 8 ? P.glassB : wall ? P.glassW : tea < 7 && r === tea ? P.teaD : tea < 7 && r > tea ? (c % 2 ? P.tea : P.teaL) : r === 7 ? P.tea : night ? mixc(P.wood, [255, 255, 255], 0.35) : [226, 233, 236])
    }
    shadow(x - 1, x + 4, y + 9)
  }
  if (night || !final) {
    for (const up of [6, 3, 0]) {
      glass(137, DESK_FAR + 6 - up, 7) // the stack: each one's top shows over the one it's in, a dark line between them
      if (up) rect(137, DESK_FAR + 8 - up, 143, DESK_FAR + 8 - up, P.glassW)
    }
    glass(174, DESK_FAR + 5, 4)
  }
  glass(146, DESK_FAR + 4, 2); glass(155, DESK_FAR + 7, 7)
  if (night || !final) glass(165, DESK_FAR + 9, 5)
  for (let i = 0; i < 4; i++) {
    const p = (t * 0.28 + i / 4) % 1, x = OX + Math.round(149 + Math.sin(p * 6 + i * 2) * 1.4), y = Math.round(DESK_FAR + 2 - p * 13)
    for (const dx of [0, 1]) if (![1, 4].includes(what[y * SW + x + dx])) g[y * SW + x + dx] = night ? [202, 163, 106, 255 * (1 - p) * 0.7] : [...mixc(g[y * SW + x + dx] ?? WALL, [255, 255, 255], (1 - p) * 0.8), 255]
  }

  // The leads, drawn last because each lies in front of what it crosses. The monitor's sag from its ports to the
  // hole in the stand, come out on our side, run down the front of the column to the foot, and part there: the power
  // lead goes over the near edge and down the front of the desk; the video lead lies along the desk, round to a plug
  // in the side of the laptop. The laptop's charger, the pale one, with a light on its plug, drops from its other
  // side straight over the near edge and down the front.
  const CX = LX + LW, CY = LY + LH + 1 // the charger's plug: its column and its top row
  rect(LX - 2, LY + LH + 1, LX - 1, LY + LH + 2, P.plug)
  rect(CX, CY, CX + 1, CY + 1, P.plug); put(CX, CY, P.led)
  part = 7
  cable([[52, 58], [52, 66], [49, 72], [COL + 4, 74]], lead)
  cable([[COL + 2, 75], [COL + 1, 79], [COL, 83], [38, 87]], lead)
  cable([[38, 87], [37, DESK_NEAR - 3], [37, DESK_NEAR], [37, DESK_LIP + 3], [36, DESK_LIP + 8], [34, SH - 1]], lead)
  cable([[38, 87], [46, 90], [60, 91], [72, 91], [LX - 6, 90], [LX - 3, LY + LH + 2]], lead)
  cable([[CX + 1, CY + 2], [CX + 2, CY + 5], [CX + 2, DESK_NEAR], [CX + 2, DESK_LIP + 3], [CX + 1, DESK_LIP + 8], [CX - 1, SH - 1]], cord)

  return { g, what, mx: OX + LX + LW / 2, lidTop: LY, lidHalf: LW / 2 + 2, monEdge: OX + MN + 2, monMid: 52, monX: OX + (MN + MF) / 2, lamp: [OX + LAMP[0], LAMP[1]] }
}

// Whether a dot of the desk is where the window's light lands: a patch the shape of the window, slanting towards us the
// way the day's shadows fall, with the window's upright as a dark bar down it.
function paned(x: number, y: number) {
  const sx = x + Math.round((y - DESK_FAR) * 0.8) // the column of the window this dot's light came through
  return inside(y, DESK_FAR + 3, DESK_NEAR - 3) && inside(sx, OX + 142, OX + 172) && sx !== OX + 157
}

// The scene. By day it's the drawing as it is. At night the drawing is the dark one, and his two screens light it. We
// never see a screen: they face him. Their light shows only where it lands, and on the wall round the
// monitor. Each dot that's lit is taken from its night colour towards its day colour (seen in cool
// screen light) by how much light reaches it.
//  - Him: the laptop's screen is tilted up at him, so it's strongest on his face and chest and falls away over his
//    shoulders and down his arms; the top of his hood gets little. The monitor adds a little from our left.
//  - The desk: dark, except the strip between the laptop and him and a patch by the monitor.
//  - The backs of the laptop and the monitor: none. They're the unlit side, dark shapes, the monitor against a soft glow on the wall.
//  - The wall behind him: a broad soft field of light, and in it his shadow, bigger than he is, thrown up and back.
//  - The lamp on the desk is the one warm light: a beam under its shade, and a pool on the wood that fades out smoothly.
//  - The moon, through the window: the sun's patch on the desk again, faint, across the lamp's pool, with the things in its way leaving their shadows in it.
export function scene(theme: Theme, t: number): Dots {
  const { g, what, mx, lidTop, lidHalf, monEdge, monMid, monX, lamp } = draw(theme, t, true)
  // whether something stands on the desk there, in the way of the window's light
  const stands = (x: number, y: number) => x < SW && [3, 4, 8].includes(what[y * SW + x])
  if (theme !== 'night') {
    // By day the light is the window, behind him on our right, so things on the desk throw short shadows towards us
    // and to our left: three rows of darker wood, fading. And the sun through the window lies on the desk at that
    // end, as a patch of brighter wood.
    for (let y = DESK_FAR + 1; y <= DESK_NEAR; y++) for (let x = 0; x < SW; x++) {
      const d = g[y * SW + x], k = what[y * SW + x] !== 2 ? 1 : stands(x + 1, y - 1) ? 0.64 : stands(x + 2, y - 2) ? 0.76 : stands(x + 3, y - 3) ? 0.88 : 1
      if (d && k < 1) for (let c = 0; c < 3; c++) d[c] *= k
      if (d && k === 1 && what[y * SW + x] === 2 && paned(x, y)) for (let c = 0; c < 3; c++) d[c] += ([255, 240, 204][c] - d[c]) * 0.45
    }
    // The last three numbers are the colour of the gap beside the dot (see Desk.tsx). Like the sky's, the gaps are what's
    // behind the dots: between the wall's dots, more wall, a touch darker; between the desk's, pale wood; and between
    // everything else's, mostly the wall or the wood it's in front of, so it's made of separate dots.
    return g.map((d, i) => {
      if (!d) return d
      const rgb = d.slice(0, 3).map((v, c) => v + ([255, 250, 242][c] - v) * 0.06)
      const y = Math.floor(i / SW), back = y < DESK_FAR ? [250, 240, 220] : y < DESK_LIP ? [222, 192, 150] : [176, 142, 108]
      const gap = what[i] === 0 ? rgb.map((v) => v * 0.97) : mixc(rgb, back, what[i] === 2 ? 0.5 : 0.65)
      return [...rgb, d[3], ...gap]
    })
  }
  const day = draw('day', t).g, COOL = [0.82, 0.89, 1] // the colour of the screens' light
  const fall = (x: number, y: number, sx: number, sy: number, r: number) => 1 / (1 + ((x - sx) ** 2 + (y - sy) ** 2) / (r * r))
  const him = (x: number, y: number) => x >= 0 && x < SW && y >= 0 && y < SH && what[y * SW + x] === 1
  for (let y = 0; y < SH; y++) for (let x = 0; x < SW; x++) {
    const i = y * SW + x, w = what[i], d = g[i], lit = day[i]
    if (!d) {
      if (y < DESK_FAR) {
        // the wall: lit, except where he stands between it and the screens
        const hid = [[0, 5], [-3, 4], [3, 4], [0, 9], [-5, 7], [5, 7]].filter(([dx, dy]) => him(x + dx, y + dy)).length / 6
        const a = 44 * Math.exp(-(((x - mx) / 54) ** 2) - ((y - 44) / 34) ** 2) * (1 - 0.85 * hid)
        // the monitor's light: one soft pool on the wall, its middle behind the monitor and towards him, so it has no edge
        const cool = a + 62 * Math.exp(-(((x - monX - 12) / 42) ** 2) - ((y - monMid + 2) / 27) ** 2) * (1 - 0.8 * hid)
        // the lamp's beam: a cone under the shade, fading on its way down to the desk
        const down = y - LAMP_AT, beam = down >= 0 ? 125 * Math.max(0, 1 - Math.abs(x - lamp[0] - 4) / (6.5 + down * 0.8)) ** 0.7 * (1 - down / 38) : 0
        if (beam > cool) g[i] = [255, 190, 108, beam]
        else if (cool > 3) g[i] = [150, 178, 255, cool]
      }
      continue
    }
    const own = (d[0] > 215 && d[2] < 140) || (d[2] > 200 && d[0] < 120) // a light of its own: the lamp's bulb and rim
    if ((w === 2 || w === 3 || w === 8 || w === 9) && !own) for (let c = 0; c < 3; c++) d[c] *= w === 3 || w === 9 ? 0.8 : w === 8 ? 0.7 : 0.5 // the room is dark: the desk and the monitor's back start darker than the drawing has them
    let k = 0
    // his lenses and his headphones are drawn in their night colours already: they keep them
    if (w === 1) k = d[4] ? 0 : Math.min(1, 1.25 * fall(x, y, mx, lidTop - 14, 20) * (y < 20 ? 0.35 + 0.65 * sm((y - 8) / 12) : 1) + (x < mx + 6 ? 0.5 * fall(x, y, monEdge + 6, monMid, 18) : 0))
    // and the lid is backlit: the screen's light is strongest on him in the three rows over its top edge and the two
    // columns beside its upper half, so it's a dark shape with a glow behind it and not a shape with a bright outline
    const up = lidTop - y, past = Math.abs(x - mx) - lidHalf
    if (w === 1 && !d[4] && past < 2) k = Math.max(k, up >= 1 && up <= 3 ? [0.95, 0.7, 0.45][up - 1] : up <= 0 && up > -14 && past > 0 ? (past < 1 ? 0.6 : 0.35) : 0)
    if ((w === 2 || w === 7 || w === 8) && y <= DESK_NEAR) k = (0.55 * Math.exp(-(((x - mx) / 34) ** 2) - ((y - DESK_FAR - 2) / 5) ** 2) + 0.45 * Math.exp(-(((x - monX) / 24) ** 2) - ((y - DESK_FAR - 3) / 5) ** 2)) * (w === 7 ? 0.5 : 1)
    if (k > 0.01 && lit) for (let c = 0; c < 3; c++) d[c] += (lit[c] * COOL[c] - d[c]) * k
    // the lamp: a warm pool on the desk under its shade, and on what stands in it, brightest under the shade and
    // fading out smoothly every way, further along the desk than across it
    const warm = ![2, 7, 8].includes(w) || own ? 0 : 0.9 * Math.exp(-(((x - lamp[0]) / 21) ** 2) - ((y - lamp[1]) / 7.5) ** 2)
    if (warm > 0.01 && lit) for (let c = 0; c < 3; c++) d[c] += (lit[c] * [1, 0.86, 0.62][c] - d[c]) * warm
    if (w === 2 && paned(x, y) && ![1, 2, 3].some((n) => stands(x + n, y - n))) for (let c = 0; c < 3; c++) d[c] = d[c] * 1.35 + [6, 9, 18][c] // the moon
  }
  return g
}
