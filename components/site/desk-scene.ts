// The picture at the foot of the page (Desk.tsx): Ali at his desk, seen from the far side of it, 191 dots by 125.
// He's behind the desk, working on the laptop in the middle of it, whose lid has its back to us with stickers of his
// tools on it; a second monitor stands to our left, turned in towards him, so we see its back at an angle. `scene`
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
const hash = (x: number, y: number) => {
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
