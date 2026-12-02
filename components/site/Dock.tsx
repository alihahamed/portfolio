'use client'

import { useEffect, useState } from 'react'
import { useInspect } from '@/components/site/Inspect'

// The dock: the page's only navigation, fixed to the bottom centre so the sky stays clear. It slides down out of the way
// while you scroll down the page and comes back up as soon as you scroll up; it stays near the top of the page, at the
// very bottom (where the footer's labels sit either side of it), and while anything in it has focus. Section jumps, then the
// switch for inspect mode (see Inspect.tsx), on screens with a pointer, and the theme switch.
const LINKS = [
  ['Work', '#work'],
  ['Activity', '#activity'],
  ['Say hi', '#hi'],
]
const ITEM =
  'whitespace-nowrap text-muted transition-[color,scale] duration-150 ease-soft hover:text-fg active:scale-[0.97]'

// The page opens on day or night by the clock where Ali is (the script in layout.tsx). This flips it for the rest of
// the visit. The theme lives on <html> rather than in React, so the button holds both labels and CSS shows the right
// one, which also means the server never has to guess which it is.
// ponytail: the choice isn't remembered; the next visit follows the clock again. Store it if that's ever wanted.
const flip = () => {
  const page = document.documentElement
  page.dataset.theme = page.dataset.theme === 'night' ? 'day' : 'night'
}

export default function Dock() {
  const inspect = useInspect()
  const [away, setAway] = useState(false)
  useEffect(() => {
    let last = window.scrollY
    let frame = 0
    const look = () => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        const y = window.scrollY
        const moved = y - last
        const end = window.innerHeight + y >= document.documentElement.scrollHeight - 2
        if (y < 80 || end) setAway(false)
        else if (moved > 6) setAway(true)
        else if (moved < -6) setAway(false)
        if (Math.abs(moved) > 6) last = y // small jitters, like a trackpad settling, don't count either way
      })
    }
    window.addEventListener('scroll', look, { passive: true })
    return () => {
      window.removeEventListener('scroll', look)
      cancelAnimationFrame(frame)
    }
  }, [])
  return (
    <>
      {inspect.overlay}
      <nav
        aria-label="Sections"
        onFocus={() => setAway(false)}
        className={`fixed bottom-4 left-1/2 z-50 flex -translate-x-1/2 gap-4 border border-line bg-bg px-4 py-3 text-label lowercase transition-[translate] duration-300 ease-soft motion-reduce:transition-none ${away ? 'translate-y-[calc(100%+1rem)]' : ''}`}
      >
        {LINKS.map(([label, href]) => (
          <a key={href} href={href} className={ITEM}>
            {label}
          </a>
        ))}
        {/* a square that fills while it's on, like a checkbox */}
        <button
          type="button"
          aria-pressed={inspect.on}
          onClick={inspect.toggle}
          className={`${ITEM} flex cursor-pointer items-center gap-2 border-l border-line pl-4 lowercase aria-pressed:text-fg pointer-coarse:hidden`}
        >
          <span aria-hidden="true" className={`size-2 ring-1 ring-current ${inspect.on ? 'bg-current' : ''}`} />
          Inspect
        </button>
        <button type="button" onClick={flip} className={`${ITEM} cursor-pointer border-l border-line pl-4 lowercase`}>
          <span className="[[data-theme=night]_&]:hidden">Night</span>
          <span className="hidden [[data-theme=night]_&]:inline">Day</span>
          <span className="sr-only"> theme</span>
        </button>
      </nav>
    </>
  )
}
