'use client'

import { useEffect, useRef, useState } from 'react'
import { Fact } from '@/components/site/Section'
import { front, reach } from '@/components/site/flip'
import { CHANNELS, COLS, LINE, ROWS, tv } from '@/components/site/tv-scene'

// "Off the clock": an old television (drawn in tv-scene.ts) standing on the line at the end of the section, as the vine
// stands on the one above, and beside it what's on: what Ali's into, a channel each. Clicking it changes the channel, with a moment of snow between;
// after the last it's switched off, and then back on.
const ON = [
  'games. just one more race.',
  'tv shows. just one more episode.',
  'design. still tweaking the easing.',
  'code. it works on my machine.',
  'chai. i lost count.',
  'off. go outside.',
]
const SIZE = { width: COLS * 4, height: ROWS * 4 }
const FRAME = 1000 / 15 // it's only dots: 15 frames a second is plenty
const SNOW = 260 // ms between channels
const FADE = 320 // ms to come on or go off

// The television on the left, standing on the section's line, and beside it the facts it's given, with its own last: what's
// on. On a phone the facts come first and it stands under them.
export default function TV({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLCanvasElement>(null)
  const under = useRef<HTMLCanvasElement>(null) // fills the gaps between its dots by day
  const turn = useRef((channel: number) => void channel)
  const [channel, setChannel] = useState(0)

  useEffect(() => {
    const canvas = ref.current!
    const pen = canvas.getContext('2d')!
    const image = pen.createImageData(COLS, ROWS)
    const gapPen = under.current!.getContext('2d')!
    const gaps = gapPen.createImageData(COLS, ROWS)
    const page = document.documentElement
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches
    let night = page.dataset.theme === 'night'
    let on = 0 // the channel
    let was = 0 // and the one before it, which folds away as it's switched off
    let changed = -Infinity // when
    const draw = (now: number) => {
      const since = still ? Infinity : now - changed
      const off = on === CHANNELS
      const fold = Math.min(1, since / FADE)
      tv(image.data, gaps.data, night, off && fold < 1 ? was : on, off ? 1 - fold : was === CHANNELS ? fold : 1, since < SNOW && !off && was < CHANNELS, still ? 3 : now / 1000)
      pen.putImageData(image, 0, 0)
      gapPen.putImageData(gaps, 0, 0)
    }
    turn.current = (next) => {
      was = on
      on = next
      changed = performance.now()
      draw(changed)
    }
    // like the vine, it keeps to the old theme until the flip-dot wave reaches it (see flip.ts)
    let swap = 0
    const themes = new MutationObserver(() => {
      const box = canvas.getBoundingClientRect()
      clearTimeout(swap)
      swap = window.setTimeout(
        () => {
          night = page.dataset.theme === 'night'
          draw(performance.now())
        },
        Number.isNaN(front()) ? 0 : reach(box.left + box.width / 2, box.top + box.height / 2),
      )
    })
    themes.observe(page, { attributeFilter: ['data-theme'] })
    draw(performance.now())
    // it moves only while it's on screen
    let raf = 0
    let last = 0
    const tick = (now: number) => {
      if (now - last >= FRAME) {
        draw(now)
        last = now
      }
      raf = requestAnimationFrame(tick)
    }
    const watch = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(raf)
      if (entry.isIntersecting && !still) raf = requestAnimationFrame(tick)
    })
    watch.observe(canvas)
    return () => {
      cancelAnimationFrame(raf)
      clearTimeout(swap)
      watch.disconnect()
      themes.disconnect()
    }
  }, [])

  const flick = () => {
    const next = (channel + 1) % ON.length
    setChannel(next)
    turn.current(next)
  }

  return (
    <div className="flex flex-col-reverse gap-x-12 sm:flex-row sm:items-end">
      {/* its box ends on the line; the controller hangs below it */}
      <button
        type="button"
        aria-label="Change the channel"
        onClick={flick}
        className="relative shrink-0 cursor-pointer self-start sm:self-end focus-visible:outline-1 focus-visible:outline-ink"
        style={{ width: COLS * 4, height: LINE * 4 }}
      >
        <canvas ref={under} aria-hidden="true" width={COLS} height={ROWS} className="absolute top-0 left-0 [image-rendering:pixelated]" style={SIZE} />
        <canvas ref={ref} aria-hidden="true" width={COLS} height={ROWS} className="dots absolute top-0 left-0" style={SIZE} />
      </button>
      <ul className="flex-1">
        {children}
        <Fact label="Off the clock">
          {/* always two lines tall, so nothing moves when the hint goes */}
          <p className="min-h-10">
            <span aria-live="polite" className="block">
              {ON[channel]}
            </span>
            {channel === 0 && <span className="block text-muted">press it for the next channel.</span>}
          </p>
        </Fact>
      </ul>
    </div>
  )
}
