'use client'

import { useEffect, useRef, useState } from 'react'
import { Fact } from '@/components/site/Fact'
import { front, reach } from '@/components/site/flip'
import { COLS, nook, ROWS } from '@/components/site/nook-scene'

// A corner to read in (drawn in nook-scene.ts), standing on the line at the end of the section, as the vine stands on the
// one above, as tall as the facts beside it. It's there to be read next to, so it keeps still: only the chai steams,
// slowly. The rest waits for you. Point at it and the easing curve in the picture on the wall draws itself again, as it
// does the first time it's seen; press the lamp and its cord is pulled, on or off. It comes on by itself at night, and
// goes off by day. On a phone the facts come first and it stands under them.
//
// It makes an entrance the first time it's scrolled to: its dots come in from the rug up, a little out of step with each
// other, the curve is drawn once the wall is there, and at night the cord is pulled last, so the light comes on in it.
const SIZE = { width: COLS * 4, height: ROWS * 4 }
const FRAME = 1000 / 24
const IDLE = 1000 / 6 // while it's only the steam
const DRAWN = 1500 // ms the curve takes
const FADE = 260 // ms the lamp takes
const COMES = 1100 // ms its dots take to come in
const OPENING = 2300 // ms from the start, when it's on the screen as the page opens: it waits for the rest (`.rise`)
const easeOut = (p: number) => 1 - (1 - p) ** 3
// when each dot comes in, 0 to 1: by its height, and a bit by chance
const TURN = Array.from({ length: COLS * ROWS }, (_, i) => {
  const chance = Math.abs(Math.sin(i * 12.9898) * 43758.5453) % 1
  return 0.72 * (1 - Math.floor(i / COLS) / ROWS) + 0.28 * chance
})

export default function Nook({ children }: { children: React.ReactNode }) {
  const dots = useRef<HTMLCanvasElement>(null)
  const under = useRef<HTMLCanvasElement>(null) // fills the gaps between its dots by day
  const act = useRef({ draw: () => {}, pull: () => {} })
  const [on, setOn] = useState(false) // the lamp, for the button's sake

  useEffect(() => {
    const canvas = dots.current!
    const page = document.documentElement
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches
    let night = page.dataset.theme === 'night'
    let came = still ? -Infinity : Infinity // when it started coming in: not yet, until it's first seen
    let dark = night && !still // its lamp is still to be switched on, at the end of that
    let lamp = { to: night && still ? 1 : 0, from: night && still ? 1 : 0, at: -Infinity }
    let curve = still ? -Infinity : Infinity // when it started being drawn: not yet, until it's first seen
    let pulled = -Infinity
    const paint = (now: number) => {
      const p = still ? 1 : Math.min(1, (now - lamp.at) / FADE)
      const scene = nook({
        night,
        lamp: lamp.from + (lamp.to - lamp.from) * p,
        curve: easeOut(Math.min(1, Math.max(0, (now - curve) / DRAWN))),
        pulled: now - pulled < 160,
        t: still ? 2 : now / 1000,
      })
      const here = Math.min(1, Math.max(0, (now - came) / COMES)) * 1.15
      for (const [el, share] of [
        [canvas, 1],
        [under.current!, night ? 0 : 0.45],
      ] as const) {
        const pen = el.getContext('2d')!
        const image = pen.createImageData(COLS, ROWS)
        scene.forEach((dot, i) => {
          const shown = Math.min(1, (here - TURN[i]) / 0.15)
          if (dot && shown > 0) image.data.set([dot[0], dot[1], dot[2], dot[3] * share * shown], i * 4)
        })
        pen.putImageData(image, 0, 0)
      }
    }
    const turn = (to: number) => {
      const now = performance.now()
      const p = Math.min(1, (now - lamp.at) / FADE)
      lamp = { to, from: lamp.from + (lamp.to - lamp.from) * p, at: now }
      dark = false
      setOn(to === 1)
      paint(now)
    }
    act.current = {
      draw: () => {
        const now = performance.now()
        if (!still && now - curve > DRAWN + 600) curve = now
      },
      pull: () => {
        pulled = performance.now()
        turn(lamp.to ? 0 : 1)
      },
    }
    const first = requestAnimationFrame(() => setOn(night && still))
    paint(performance.now())

    // it moves only while it's on screen
    let raf = 0
    let last = 0
    const tick = (now: number) => {
      if (dark && now - came > COMES + 250) act.current.pull()
      const busy = now - came < COMES + 100 || now - curve < DRAWN + 100 || now - lamp.at < FADE + 100 || now - pulled < 300
      if (now - last >= (busy ? FRAME : IDLE)) {
        paint(now)
        last = now
      }
      raf = requestAnimationFrame(tick)
    }
    const watch = new IntersectionObserver(
      ([entry]) => {
        cancelAnimationFrame(raf)
        if (!entry.isIntersecting || still) return
        raf = requestAnimationFrame(tick)
        if (came === Infinity && entry.intersectionRatio > 0.3) came = Math.max(performance.now(), OPENING)
        if (curve === Infinity && entry.intersectionRatio > 0.7) curve = Math.max(performance.now(), came + COMES) + 200
      },
      { threshold: [0, 0.35, 0.75] },
    )
    watch.observe(canvas)

    // it keeps to the old theme until the flip-dot wave reaches it (see flip.ts)
    let swap = 0
    const themes = new MutationObserver(() => {
      const box = canvas.getBoundingClientRect()
      clearTimeout(swap)
      swap = window.setTimeout(
        () => {
          night = page.dataset.theme === 'night'
          if (came === Infinity) dark = night // it hasn't come in yet, and will switch the lamp on itself
          else turn(night ? 1 : 0)
        },
        Number.isNaN(front()) ? 0 : reach(box.left + box.width / 2, box.top + box.height / 2),
      )
    })
    themes.observe(page, { attributeFilter: ['data-theme'] })
    return () => {
      cancelAnimationFrame(first)
      cancelAnimationFrame(raf)
      clearTimeout(swap)
      watch.disconnect()
      themes.disconnect()
    }
  }, [])

  return (
    <div className="flex flex-col-reverse gap-x-12 gap-y-8 sm:flex-row">
      <div
        onPointerEnter={() => act.current.draw()}
        className="relative -ml-4 shrink-0 sm:self-end" // the frame and the blanket line up with the text, and the rug's fringe runs out past it; it stays on the line when there's a song to list too
        style={SIZE}
      >
        <canvas
          ref={under}
          aria-hidden="true"
          width={COLS}
          height={ROWS}
          className="absolute inset-0 [image-rendering:pixelated]"
          style={SIZE}
        />
        <canvas
          ref={dots}
          role="img"
          aria-label="an armchair with a blanket over it, a lamp, and a glass of chai on a small table"
          width={COLS}
          height={ROWS}
          className="dots absolute inset-0"
          style={SIZE}
        />
        {/* over the shade and its cord */}
        <button
          type="button"
          aria-label="Lamp"
          aria-pressed={on}
          onClick={() => act.current.pull()}
          className="absolute top-4 left-[108px] h-16 w-20 cursor-pointer focus-visible:outline-1 focus-visible:outline-ink"
        />
      </div>
      {/* the first fact starts level with the top of the picture, which leaves the last some room above the line */}
      <ul className="flex-1 [&>li:nth-child(2)]:[--n:1] [&>li:nth-child(3)]:[--n:2] [&>li:nth-child(4)]:[--n:3] [&>li:nth-child(5)]:[--n:4]">
        {children}
        <Fact label="Off the clock">
          binging shows, hiking and some sports now and then. very original, i know.
        </Fact>
      </ul>
    </div>
  )
}
