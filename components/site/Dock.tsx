'use client'

import { Link } from 'next-transition-router'
import { useEffect, useRef, useState } from 'react'
import { reach, wave } from '@/components/site/flip'
import { useInspect } from '@/components/site/Inspect'

// The dock: the page's only navigation, fixed to the bottom centre so the sky stays clear. It slides down out of the way
// while you scroll down the page and comes back up as soon as you scroll up; it stays near the top of the page, at the
// very bottom (where the footer's labels sit either side of it), and while anything in it has focus. Section jumps, then the
// switch for inspect mode (see Inspect.tsx), on screens with a pointer, and the theme switch. It floats a little above
// the page, on a soft shadow, with a square node at each corner like the ones where the page's lines cross the rails,
// and a dot slides under whichever section you're in.
const LINKS = [
  ['Work', '#work'],
  ['Case study', '#case'],
  ['Activity', '#activity'],
  ['Say hi', '#hi'],
]
// each item a 40px tall target (44px on a touch screen)
const ITEM =
  'relative flex h-10 items-center px-2 whitespace-nowrap text-fg/70 transition-[color,scale] duration-150 ease-soft hover:text-fg active:scale-[0.97] max-[359px]:px-1 pointer-coarse:h-11'
const NODE = 'absolute size-[5px] bg-fg' // centred on the border's corners
const RULE = <span aria-hidden="true" className="mx-1 h-4 w-px bg-line" />
// the theme switch's icons, in 2px pixels: the moon to go to night, the sun to go back to day
const MOON = ['..##...', '.##....', '##.....', '##.....', '###..##', '.#####.', '..###..']
const SUN = ['...#...', '.#...#.', '..###..', '#.###.#', '..###..', '.#...#.', '...#...']
const Pixels = ({ art, className }: { art: string[]; className: string }) => (
  <svg aria-hidden="true" viewBox="0 0 14 14" className={`size-3.5 fill-current ${className}`}>
    {art.flatMap((row, y) => [...row].map((c, x) => (c === '#' ? <rect key={`${x}${y}`} x={x * 2} y={y * 2} width="2" height="2" /> : null)))}
  </svg>
)
// the site's tooltip, here above its button since the dock is at the bottom of the screen
const TIP =
  'pointer-events-none absolute bottom-full left-1/2 mb-2 origin-bottom -translate-x-1/2 scale-[0.97] bg-fg px-2 py-1 text-label whitespace-nowrap text-bg opacity-0 transition-[opacity,scale] duration-[125ms] ease-soft group-hover:scale-100 group-hover:opacity-100 group-focus-visible:scale-100 group-focus-visible:opacity-100'

// The page opens on day or night by the clock where Ali is (the script in layout.tsx). This flips it for the rest of
// the visit. The theme lives on <html> rather than in React, so the button holds both icons and CSS shows the right
// one, which also means the server never has to guess which it is.
// ponytail: the choice isn't remembered; the next visit follows the clock again. Store it if that's ever wanted.
//
// The change is a little show. If the sky is in view, its sun or moon first sets (Sky.tsx listens for `sunset`); then
// the page turns over to the other theme like a flip-dot sign, a wave crossing it in which every dot turns over
// (`.turn` in globals.css); and the new sun or moon rises behind the wave. The browser does the wave (a view
// transition: a picture of the old page and the live new one, each under a moving mask), so nothing is redrawn but the
// masks. The sky and the desk would stop in that picture, so they're kept out of it and draw the wave themselves (see
// flip.ts). Without view transitions, or with motion turned down, it simply flips.
const SET = 450 // ms the sun or moon takes to set, before the page turns
let turning = false
const flip = () => {
  const page = document.documentElement
  page.dataset.theme = page.dataset.theme === 'night' ? 'day' : 'night'
  document.querySelector<HTMLMetaElement>('meta[name=theme-color]')!.content = getComputedStyle(page).getPropertyValue('--bg')
}
const turn = (from: HTMLElement) => {
  if (!document.startViewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches) return flip()
  if (turning) return
  turning = true
  const page = document.documentElement
  const sky = document.querySelector('[data-sky]')?.getBoundingClientRect()
  const seen = !!sky && sky.bottom > 0
  if (seen) dispatchEvent(new Event('sunset'))
  setTimeout(() => {
    // the dock and the desk's labels swap themes as the wave reaches their middles
    for (const [name, el] of [['--dock-in', from], ['--tags-in', document.querySelector('[data-tags]')]] as const) {
      const box = el?.getBoundingClientRect()
      if (box) page.style.setProperty(name, `${reach(box.left + box.width / 2, box.top + box.height / 2)}ms`)
    }
    page.classList.add('turn')
    const shift = document.startViewTransition(() => {
      wave.start()
      flip()
    })
    shift.finished.finally(() => {
      wave.done()
      page.classList.remove('turn')
      turning = false
    })
  }, seen ? SET : 0)
}

// `links` are the page's own: section jumps, or a way to another page, which is never where you are.
export default function Dock({ links: pages = LINKS }: { links?: string[][] }) {
  const inspect = useInspect()
  const [away, setAway] = useState(false)
  // the section you're in (its index in LINKS, or -1 above the first), and where its link's middle is, for the dot
  const [here, setHere] = useState(-1)
  const [dot, setDot] = useState(0)
  const links = useRef<(HTMLAnchorElement | null)[]>([])
  useEffect(() => {
    const link = links.current[here]
    if (link) setDot(link.offsetLeft + link.offsetWidth / 2)
  }, [here])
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
        // you're in the last section whose top has come up past a line 30% down the screen; at the very bottom, the last
        const tops = pages.map(([, href]) => (href[0] === '#' && document.querySelector(href)?.getBoundingClientRect().top) || Infinity)
        setHere(end ? pages.length - 1 : tops.findLastIndex((top) => top < window.innerHeight * 0.3))
      })
    }
    look()
    window.addEventListener('scroll', look, { passive: true })
    return () => {
      window.removeEventListener('scroll', look)
      cancelAnimationFrame(frame)
    }
  }, [pages])
  return (
    <>
      {inspect.overlay}
      <nav
        aria-label="Sections"
        data-cursor="go"
        onFocus={() => setAway(false)}
        className={`rise fixed bottom-4 left-1/2 [--i:14] z-50 flex [view-transition-name:dock] -translate-x-1/2 items-center border border-line bg-bg px-2 text-label lowercase shadow-[0_10px_30px_-10px_rgb(0_0_0/0.3),0_2px_6px_-2px_rgb(0_0_0/0.1)] transition-[translate] duration-300 ease-soft motion-reduce:transition-none ${away ? 'translate-y-[calc(100%+1.5rem)]' : ''}`}
      >
        <span aria-hidden="true" className={`${NODE} -top-[3px] -left-[3px]`} />
        <span aria-hidden="true" className={`${NODE} -top-[3px] -right-[3px]`} />
        <span aria-hidden="true" className={`${NODE} -bottom-[3px] -left-[3px]`} />
        <span aria-hidden="true" className={`${NODE} -right-[3px] -bottom-[3px]`} />
        {pages.map(([label, href], n) => {
          const To = href[0] === '#' ? 'a' : Link // another page is turned to, not jumped to
          return (
          <To
            key={href}
            ref={(el) => {
              links.current[n] = el
            }}
            href={href}
            aria-current={n === here ? 'location' : undefined}
            className={`${ITEM} aria-[current]:text-fg`}
          >
            {label}
          </To>
          )
        })}
        {/* the dot under the section you're in, sliding from link to link */}
        <span
          aria-hidden="true"
          className={`absolute bottom-1.5 left-0 size-[3px] bg-fg transition-[translate,opacity] duration-300 ease-soft motion-reduce:transition-none ${here < 0 ? 'opacity-0' : ''}`}
          style={{ translate: `${dot - 1.5}px 0` }}
        />
        {RULE}
        {/* a square that fills while it's on, like a checkbox */}
        <button
          type="button"
          aria-pressed={inspect.on}
          onClick={inspect.toggle}
          className={`${ITEM} cursor-pointer gap-2 lowercase aria-pressed:text-fg pointer-coarse:hidden`}
        >
          <span aria-hidden="true" className={`size-2 ring-1 ring-current ${inspect.on ? 'bg-current' : ''}`} />
          Inspect
        </button>
        <span className="contents pointer-coarse:hidden">{RULE}</span>
        <button type="button" onClick={(e) => turn(e.currentTarget.closest('nav')!)} className={`${ITEM} group cursor-pointer`}>
          <Pixels art={MOON} className="[[data-theme=night]_&]:hidden" />
          <Pixels art={SUN} className="hidden [[data-theme=night]_&]:block" />
          <span className="sr-only">
            <span className="[[data-theme=night]_&]:hidden">Night</span>
            <span className="hidden [[data-theme=night]_&]:inline">Day</span> theme
          </span>
          <span aria-hidden="true" className={TIP}>
            <span className="[[data-theme=night]_&]:hidden">night</span>
            <span className="hidden [[data-theme=night]_&]:inline">day</span>
          </span>
        </button>
      </nav>
    </>
  )
}
