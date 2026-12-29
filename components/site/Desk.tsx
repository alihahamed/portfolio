'use client'

import { useEffect, useRef } from 'react'
import { FRAME, HIM, SH, SW, hash, scene, type Theme } from '@/components/site/desk-scene'
import { face, front as wavefront } from '@/components/site/flip'

// The foot of the page: Ali at his desk, seen from the far side of it, in the page's dots (desk-scene.ts draws it).
// The page opens on the sky and closes here. It has no label and no rule above it; it fills the width between the
// rails, and the front of the desk runs off the bottom of the page. It follows the page's theme: by day the room is lit from the
// window, at night by his screens and the desk lamp. He nods along to whatever's in his headphones, types, and now and
// then looks across at the other screen.
//
// It fills in as it's scrolled to, from the top down, just ahead of the bottom of the screen: over the last thirty rows the
// dots are scattered, fewer and fewer of them, so the picture gathers out of them as it comes up. It's the scrolling that
// draws it, with no clock of its own, so it's never early or late, and what has come in stays. The labels fade in once it's nearly
// all there. With motion turned down it's simply there.
//
// On the desk's front, as two paper labels stuck to the wood, is the page's last line: whose it is, and the way back
// up. They're the last things to scroll into view: level with the dock, one either side of it, or on a narrow screen,
// where the dock fills the width, just above it. They line up with the sections' text.
//
// The canvas holds one pixel per dot and is scaled up four times; `.dots` cuts the gaps between them. The picture is
// 764px wide, the space between the rails on a desktop. On a narrower screen it isn't scaled, so its dots stay the
// page's dots: it's cropped to him and his laptop, shifted by whole dots, in a box a whole number of dots wide.
// By day a second canvas under it fills the gaps with what's behind the dots, the wall or the desk, as the sky shows
// between its clouds' dots: the white page there would wash the picture out. At night the dark page is right.
//
// When the theme is switched, the flip-dot wave (see flip.ts) crosses it like the rest of the page, but drawn here, dot
// by dot from the scene in both themes, so he keeps moving through it (the page's own picture of him would stand still;
// see `.turn` in globals.css).
const STILL = 2 * FRAME // the moment shown when motion is turned down
const TAG = 'bg-bg px-2 py-1' // a label: 24px tall, six dots
const PLACE = { width: SW * 4, height: SH * 4, left: `clamp(100% - ${SW * 4}px, round(down, 50% - ${HIM * 4}px, 4px), 0px)` }
const EDGE = 30 // rows over which the dots thin out
const CATCH = 140 // ms it takes to catch up with the scrolling, more or less, so a flick to the bottom still draws it

export default function Desk() {
  const canvas = useRef<HTMLCanvasElement>(null)
  const under = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const el = canvas.current!
    const box = el.parentElement!
    const pen = el.getContext('2d')!
    const image = pen.createImageData(SW, SH)
    const gapPen = under.current!.getContext('2d')!
    const gaps = gapPen.createImageData(SW, SH)
    const page = document.documentElement
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches
    const themed = (): Theme => (page.dataset.theme === 'night' ? 'night' : 'day')
    let theme = themed()
    let dots: ReturnType<typeof scene> = []
    let old: Theme | null = null // the theme being turned away from, while the wave crosses
    let before: ReturnType<typeof scene> = [] // the scene in it
    let front = still ? Infinity : 0 // the row the last of the dots have reached
    const paint = () => {
      const f = old ? wavefront() : NaN
      if (old && Number.isNaN(f)) old = null // the wave has passed
      const box = old ? el.getBoundingClientRect() : null
      for (let y = 0; y < SH; y++)
        for (let x = 0; x < SW; x++) {
          const i = y * SW + x
          const there = front - y >= EDGE * hash(x * 7 + 3, y * 11 + 5)
          // which theme this dot shows, and how much of it: all, a sliver as it turns, or none edge on
          const side = box ? face(f, box.left + x * 4 + 1.5, box.top + y * 4 + 1.5) : -1
          const d = there ? (side > 0 ? before[i] : dots[i]) : null
          for (let c = 0; c < 3; c++) image.data[i * 4 + c] = d ? d[c] : 0
          image.data[i * 4 + 3] = d ? d[3] * Math.abs(side) : 0
          for (let c = 0; c < 3; c++) gaps.data[i * 4 + c] = d ? d[4 + c] : 0
          const filled = (side > 0 ? old : theme) === 'day' && Math.abs(side) === 1 // not while it's turning over
          gaps.data[i * 4 + 3] = d && filled ? d[3] ** 2 / 255 : 0 // fainter still where the dots are faint
        }
      pen.putImageData(image, 0, 0)
      gapPen.putImageData(gaps, 0, 0)
    }
    const draw = () => {
      const t = still ? STILL : performance.now() / 1000
      dots = scene(theme, t)
      if (old) before = scene(old, t)
      paint()
    }
    if (still) box.dataset.in = ''
    draw()
    // redrawn when the theme is switched (see the dock), since it may not be moving
    const themes = new MutationObserver(() => {
      if (!Number.isNaN(wavefront())) old = theme
      theme = themed()
      draw()
    })
    themes.observe(page, { attributeFilter: ['data-theme'] })
    // It moves only while it's on screen, a pose at a time (a pose is some 10ms of drawing); while it's coming in the
    // edge moves every frame.
    let raf = 0
    let last = 0
    let then = 0
    const frame = (now: number) => {
      const seen = (Math.min(innerHeight, document.documentElement.clientHeight) - box.getBoundingClientRect().top) / 4 // rows of it on the screen
      const due = Math.min(1, seen / (SH - 1)) * (SH + EDGE)
      const coming = due > front + 0.1 && front < SH + EDGE
      if (coming) front += (due - front) * (1 - Math.exp(-Math.min(50, now - then) / CATCH))
      if (front > SH) box.dataset.in = ''
      then = now
      if (now - last >= FRAME * 1000) {
        draw()
        last = now
      } else if (coming || old) paint() // the edge, or the wave, moves every frame
      raf = requestAnimationFrame(frame)
    }
    const watch = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(raf)
      if (entry.isIntersecting && !still) raf = requestAnimationFrame(frame)
    })
    watch.observe(el)
    return () => {
      cancelAnimationFrame(raf)
      watch.disconnect()
      themes.disconnect()
    }
  }, [])

  return (
    <div
      data-why="the page ends on a picture with no label: 191 dots by 116, the full width between the rails, its desk running off the bottom of the page. the two labels on the desk's front are the footer. on a narrow screen it's cropped to him and his laptop rather than scaled, so its dots stay on the page's 4px grid."
      className="group relative mx-auto overflow-hidden [view-transition-name:desk]"
      style={{ height: SH * 4, width: 'round(down, 100%, 4px)' }}
    >
      <canvas ref={under} width={SW} height={SH} aria-hidden="true" className="absolute top-0 max-w-none [image-rendering:pixelated]" style={PLACE} />
      <canvas
        ref={canvas}
        width={SW}
        height={SH}
        role="img"
        aria-label="Ali at his desk, seen from behind his laptop, in a hoodie with headphones on, a second monitor beside him."
        className="dots absolute top-0 max-w-none"
        style={PLACE}
      />
      <footer data-tags className="absolute inset-x-4 [view-transition-name:desk-tags] bottom-[72px] flex justify-between text-label text-fg lowercase opacity-0 transition-opacity duration-300 group-data-in:opacity-100 sm:inset-x-6 md:bottom-6">
        <span className={TAG}>ali ahmed, 2026</span>
        <a href="#" className={`${TAG} transition-colors duration-150 hover:text-fg`}>
          back to top ↑
        </a>
      </footer>
    </div>
  )
}
