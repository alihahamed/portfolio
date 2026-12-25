'use client'

import { useEffect, useRef } from 'react'
import { beat, DOT, gap, shade, SHEET, type Colour } from '@/components/site/field'

// The top of a case study, where the front page has its sky: a field of the same dots in the project's own colour, with
// its mark picked out of them in the middle, running from rail to rail. A slow ripple goes through the field, a few shades
// of the one colour. Towards the bottom the dots get smaller until there are none, like a print running out of ink; they
// keep their colour, since fading that into a white page only makes it milky. The mark stays whole.
const COLS = SHEET / DOT
const ROWS = 68
const FADE = 38 // the row where they start to shrink
const FRAME = 1000 / 12
// how big the dots of each row are: whole ones are 3px, like the sky's
const SIZES = Array.from({ length: ROWS }, (_, y) => 3 * Math.min(1, 1 - (y - FADE) / (ROWS - FADE)))

export default function Cover({
  mark,
  size: [w, h],
  field,
}: {
  mark: string
  size: [number, number] // how big the mark is, in dots
  field: Colour
}) {
  const ref = useRef<HTMLCanvasElement>(null)
  const [r, g, b] = field
  useEffect(() => {
    const canvas = ref.current!
    const pen = canvas.getContext('2d')!
    const [left, top] = [Math.round((COLS - w) / 2), 7]
    let art: Uint8ClampedArray | null = null
    const draw = (t: number) => {
      pen.clearRect(0, 0, canvas.width, canvas.height)
      for (let y = 0; y < ROWS; y++)
        for (let x = 0; x < COLS; x++) {
          const inside = art && x >= left && x < left + w && y >= top && y < top + h
          const a = inside ? ((y - top) * w + x - left) * 4 : 0
          if (inside && art![a + 3] > 110) {
            pen.fillStyle = `rgb(${art![a]} ${art![a + 1]} ${art![a + 2]})`
            pen.fillRect(x * DOT, y * DOT, 3, 3)
            continue
          }
          const dot = SIZES[y]
          const light = shade(x, y, t)
          pen.fillStyle = `rgb(${r * light} ${g * light} ${b * light})`
          const nudge = (3 - dot) / 2 // it shrinks towards its own middle
          pen.fillRect(x * DOT + nudge, y * DOT + nudge, dot, dot)
        }
    }
    draw(beat(performance.now()))
    const picture = new Image()
    picture.onload = () => {
      const small = new OffscreenCanvas(w, h).getContext('2d')!
      small.imageSmoothingQuality = 'high'
      small.drawImage(picture, 0, 0, w, h)
      art = small.getImageData(0, 0, w, h).data
      draw(beat(performance.now()))
    }
    picture.src = mark

    let raf = 0
    let last = 0
    const tick = (now: number) => {
      if (now - last >= FRAME) {
        draw(beat(now))
        last = now
      }
      raf = requestAnimationFrame(tick)
    }
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches
    const watch = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(raf)
      if (entry.isIntersecting && !still) raf = requestAnimationFrame(tick)
    })
    watch.observe(canvas)
    return () => {
      picture.onload = null
      cancelAnimationFrame(raf)
      watch.disconnect()
    }
  }, [mark, w, h, r, g, b])
  return (
    <div
      aria-hidden="true"
      className="relative overflow-hidden [[data-theme=night]_&]:brightness-85"
      style={{ height: ROWS * DOT }}
    >
      {/* what shows in the gaps between the dots, darker than they are, and gone by the time they shrink */}
      <div
        className="absolute inset-x-0 top-0"
        style={{
          height: (FADE + 6) * DOT,
          background: `rgb(${gap(field).join(' ')})`,
          maskImage: 'linear-gradient(#000 45%, transparent)',
        }}
      />
      <canvas
        ref={ref}
        width={COLS * DOT}
        height={ROWS * DOT}
        className="absolute top-0 left-1/2 max-w-none -translate-x-1/2 [image-rendering:pixelated]"
        style={{ width: COLS * DOT, height: ROWS * DOT }}
      />
    </div>
  )
}
