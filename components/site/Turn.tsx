'use client'

import gsap from 'gsap'
import { createTransition } from '@/components/curtain/transition-core'
import { beat, DOT, FIELDS, gap, shade, SHEET, type Colour } from '@/components/site/field'

// The turn from one page to another: curtain's dither, in the site's own dots. It takes the colour of the case study
// you're going to, or coming back from, and spreads out from where you pressed. On the way into a case study it clears
// from the bottom up, so the last of it is the page's own cover, dot for dot; on the way home it clears from the top down.
const BLOCK = 2 // dots to a square of the dither
const SOFT = 0.45 // how deep the edge between covered and clear is, against the screen
const N = 8
// the order a patch of squares fills in, spread as evenly as it can be
const ORDER = (() => {
  let m = [[0]]
  while (m.length < N) {
    const s = m.length
    m = Array.from({ length: s * 2 }, (_, y) =>
      Array.from({ length: s * 2 }, (_, x) => {
        const v = m[y % s][x % s] * 4
        return v + (y < s ? (x < s ? 0 : 2) : x < s ? 3 : 1)
      }),
    )
  }
  return m.map((row) => row.map((v) => (v + 0.5) / (N * N)))
})()

type Rig = {
  pens: CanvasRenderingContext2D[] // the dots, and what's in the gaps between them
  images: ImageData[]
  cols: number
  rows: number
  first: number // which column of the cover its own first column is
  field: Colour
  home: boolean
}
let rig: Rig | null = null
let press: [number, number] | null = null // where the last press was

function prepare(overlay: HTMLElement, from = '', to = ''): Rig {
  const { clientWidth: w, clientHeight: h } = overlay
  const sheet = (w - SHEET) / 2 // where the cover's own dots start
  const first = -Math.ceil(sheet / DOT)
  const left = sheet + first * DOT
  const [cols, rows] = [Math.ceil((w - left) / DOT), Math.ceil(h / DOT)]
  const canvases = [...overlay.querySelectorAll('canvas')]
  const pens = canvases.map((canvas) => {
    canvas.width = cols
    canvas.height = rows
    Object.assign(canvas.style, { left: `${left}px`, width: `${cols * DOT}px`, height: `${rows * DOT}px` })
    return canvas.getContext('2d')!
  })
  const name = (path: string) => path.split(/[?#]/)[0].slice(1)
  const into = FIELDS[name(to)]
  return {
    pens,
    images: pens.map((pen) => pen.createImageData(cols, rows)),
    cols,
    rows,
    first,
    field: into ?? FIELDS[name(from)] ?? FIELDS.opspro,
    home: !into,
  }
}

// `at` is how far the edge has got, and `far` how far away from where it starts each place is, both 0 to 1.
function paint(r: Rig, at: number, far: (x: number, y: number) => number, filling: boolean) {
  const { pens, images, cols, rows, first, field } = r
  const [dots, gaps] = images.map((image) => image.data)
  const between = gap(field)
  const t = beat(performance.now())
  for (let y = 0; y < rows; y++)
    for (let x = 0; x < cols; x++) {
      const i = (y * cols + x) * 4
      const [bx, by] = [Math.floor(x / BLOCK), Math.floor(y / BLOCK)]
      const passed = (at * (1 + SOFT) - far(bx * BLOCK, by * BLOCK)) / SOFT > ORDER[by % N][bx % N]
      if (passed !== filling) {
        dots[i + 3] = gaps[i + 3] = 0
        continue
      }
      const light = shade(x + first, y, t)
      for (let c = 0; c < 3; c++) {
        dots[i + c] = field[c] * light
        gaps[i + c] = between[c]
      }
      dots[i + 3] = gaps[i + 3] = 255
    }
  pens.forEach((pen, n) => pen.putImageData(images[n], 0, 0))
}

export default createTransition<object>({
  defaults: {},
  overlay: (
    <div className="absolute inset-0 overflow-clip [[data-theme=night]_&]:brightness-85">
      <canvas className="dots absolute top-0 z-10 max-w-none" />
      <canvas className="absolute top-0 max-w-none [image-rendering:pixelated]" />
    </div>
  ),
  setup: () => {
    addEventListener('pointerdown', (e) => (press = [e.clientX, e.clientY]), { capture: true, passive: true })
  },
  leave: ({ overlay, from, to, done }) => {
    const r = (rig = prepare(overlay, from, to))
    const [px, py] = press ? press.map((v) => v / DOT) : [r.cols / 2, r.rows / 2]
    const most = Math.hypot(Math.max(px, r.cols - px), Math.max(py, r.rows - py))
    const far = (x: number, y: number) => Math.hypot(x - px, y - py) / most
    const v = { at: 0 }
    const move = gsap.to(v, {
      at: 1,
      duration: 0.6,
      ease: 'power1.inOut',
      onUpdate: () => paint(r, v.at, far, true),
      onComplete: done,
    })
    return () => move.kill()
  },
  enter: ({ overlay, done }) => {
    const r = (rig ??= prepare(overlay))
    const far = (_: number, y: number) => (r.home ? y : r.rows - 1 - y) / r.rows
    const v = { at: 0 }
    const move = gsap.to(v, {
      at: 1,
      delay: 0.08,
      duration: 0.8,
      ease: 'power1.inOut',
      onUpdate: () => paint(r, v.at, far, false),
      onComplete: done,
    })
    return () => move.kill()
  },
})
