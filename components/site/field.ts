// The field of dots a case study is covered in: its colour, and the slow ripple through it. The cover (Cover.tsx) and the
// turn from page to page (Turn.tsx) both draw it, and from the same clock, so one can become the other.
export type Colour = [number, number, number]
export const DOT = 4
export const SHEET = 768 // px between the rails, which its columns are counted from
export const FIELDS: Record<string, Colour> = { ourhive: [242, 176, 44], opspro: [0, 204, 188], stafford: [122, 20, 38] }
export const gap = (field: Colour) => field.map((c) => Math.round(c * 0.72)) as Colour // what shows between the dots
export const beat = (now: number) => now / 1400
// how light the dot in this column and row is, in steps rather than a gradient
export const shade = (x: number, y: number, t: number) => {
  const wave = Math.sin(x * 0.09 + t) + Math.sin(y * 0.17 - t * 0.7 + x * 0.03) + Math.sin((x + y) * 0.05 + t * 0.5)
  return 0.84 + (Math.round(wave * 1.3) / 1.3) * 0.055
}
