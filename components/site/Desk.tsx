'use client'

import { useEffect, useRef } from 'react'
import { FRAME, HIM, SH, SW, scene } from '@/components/site/desk-scene'

// The foot of the page: Ali at his desk, seen from the far side of it, in the page's dots (desk-scene.ts draws it).
// The page opens on the sky and closes here. It has no label and no rule above it; it fills the width between the
// rails, and the front of the desk runs off the bottom of the page. His tools are the stickers on the back of his
// laptop's lid. It follows the page's theme: by day the room is lit from the window, at night by his screens and the
// desk lamp. He nods along to whatever's in his headphones, types, and now and then looks across at the other screen.
//
// On the desk's front, as two paper labels stuck to the wood, is the page's last line: whose it is, and the way back
// up. They're the last things to scroll into view: level with the dock, one either side of it, or on a narrow screen,
// where the dock fills the width, just above it. They line up with the sections' text.
//
// The canvas holds one pixel per dot and is scaled up four times; `.dots` cuts the gaps between them. The picture is
// 764px wide, the space between the rails on a desktop. On a narrower screen it isn't scaled, so its dots stay the
// page's dots: it's cropped to him and his laptop, shifted by whole dots, in a box a whole number of dots wide.
const STILL = 2 * FRAME // the moment shown when motion is turned down
const TAG = 'bg-bg px-2 py-1' // a label: 24px tall, six dots

export default function Desk() {
  const canvas = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const el = canvas.current!
    const pen = el.getContext('2d')!
    const image = pen.createImageData(SW, SH)
    const page = document.documentElement
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches
    const draw = () => {
      const dots = scene(page.dataset.theme === 'night' ? 'night' : 'day', still ? STILL : performance.now() / 1000)
      for (let i = 0; i < SW * SH; i++) {
        const d = dots[i]
        for (let c = 0; c < 4; c++) image.data[i * 4 + c] = d ? d[c] : 0
      }
      pen.putImageData(image, 0, 0)
    }
    draw()
    // redrawn when the theme is switched (see the dock), since it may not be moving
    const themes = new MutationObserver(draw)
    themes.observe(page, { attributeFilter: ['data-theme'] })
    // It moves only while it's on screen, a pose at a time: a frame is some 10ms of drawing.
    let raf = 0
    let last = 0
    const frame = (now: number) => {
      if (now - last >= FRAME * 1000) {
        draw()
        last = now
      }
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
      data-why="the page ends on a picture with no label: 191 dots by 125, the full width between the rails, its desk running off the bottom of the page. the two labels on the desk's front are the footer. on a narrow screen it's cropped to him and his laptop rather than scaled, so its dots stay on the page's 4px grid."
      className="relative mx-auto overflow-hidden"
      style={{ height: SH * 4, width: 'round(down, 100%, 4px)' }}
    >
      <canvas
        ref={canvas}
        width={SW}
        height={SH}
        role="img"
        aria-label="Ali at his desk, seen from behind his laptop, in a hoodie with headphones on, a second monitor beside him. On the laptop's lid are stickers of the tools he works with: TypeScript, React, Next.js, Tailwind, Supabase and Expo."
        className="dots absolute top-0 max-w-none"
        style={{ width: SW * 4, height: SH * 4, left: `clamp(100% - ${SW * 4}px, round(down, 50% - ${HIM * 4}px, 4px), 0px)` }}
      />
      <footer className="absolute inset-x-4 bottom-[72px] flex sm:inset-x-6 md:bottom-6 justify-between text-label text-fg lowercase">
        <span className={TAG}>ali ahmed, 2026</span>
        <a href="#" className={`${TAG} transition-colors duration-150 hover:text-fg`}>
          back to top ↑
        </a>
      </footer>
    </div>
  )
}
