'use client'

import { type CSSProperties, useEffect, useRef, useState } from 'react'

// OurHive on the front page: a pyramid of honeycomb in pencil, with its own face at the top and, under it, the people in a
// group and what they do together. The comb goes on past the pyramid, fainter with every cell, until it's gone into the
// page. The honey is dots, like the sky and the cat. The first time it's seen, the comb is drawn from the middle outwards, a
// row at a time from the top, then what's in the cells, and then the honey comes up. Point at a cell and it fills up.
const HEX = 'M0 -40L36 -20V20L0 40L-36 20V-20Z'
const HEAD = 'M-16 -1a16 17 0 1 0 32 0a16 17 0 1 0 -32 0'
const SMILE = 'M-6 -4v2M6 -4v2M-7 6C-3 11 3 11 7 6'
const DOODLES = {
  short: `${HEAD}${SMILE}M-17 -5C-14 -25 14 -25 17 -5C8 -14 -4 -8 -17 -5`,
  long: `${HEAD}${SMILE}M-16 -4C-24 14 -22 20 -19 24M16 -4C24 14 22 20 19 24M-15 -8C-2 -10 6 -16 7 -18`,
  glasses: `${HEAD}M-11 -3a4.500 4.500 0 1 0 9 0a4.500 4.500 0 1 0 -9 0M2 -3a4.500 4.500 0 1 0 9 0a4.500 4.500 0 1 0 -9 0M-2 -3H2M-6 8H6M-16 -6C-22 -13 -14 -21 -9 -17C-7 -25 6 -25 8 -17C15 -21 21 -12 16 -6`,
  bike: 'M-24 8a9 9 0 1 0 18 0a9 9 0 1 0 -18 0M6 8a9 9 0 1 0 18 0a9 9 0 1 0 -18 0M-15 8L-5 -8H8L15 8M-5 -8L1 8L8 -8M-9 -11H-2M8 -8L6 -15H12',
  cake: 'M-14 4H14L10 20H-10ZM-16 4C-19 -6 -8 -8 -6 -8C-4 -17 8 -17 8 -7C19 -6 16 2 15 4M0 -14V-22M-5 8L-4 16M5 8L4 16',
  ball: 'M-17 0a17 17 0 1 0 34 0a17 17 0 1 0 -34 0M0 -7L7 -2L4 6H-4L-7 -2ZM0 -7V-17M7 -2L16 -5M4 6L10 13M-4 6L-10 13M-7 -2L-16 -5',
  car: 'M-25 9V-1C-25 -5 -19 -6 -15 -6L-8 -17H10L17 -6C25 -6 27 -3 27 1V9ZM-19 9a5.500 5.500 0 1 0 11 0a5.500 5.500 0 1 0 -11 0M8 9a5.500 5.500 0 1 0 11 0a5.500 5.500 0 1 0 -11 0M-12 -6H15M1 -17V-6',
  hive: 'M-9 -13a5 5 0 1 0 .1 0M10 -9a5 5 0 1 0 .1 0M-19 8C-20 -1 -8 1 0 3C10 6 20 -1 20 7C20 15 10 14 2 11C-6 8 -17 16 -19 8',
  chat: 'M-18 -13H18V8H-2L-9 17V8H-18ZM-9 -6H9M-9 1H4',
  home: 'M-15 16V-4L0 -18L15 -4V16ZM-4 16V5H4V16M-20 0L0 -18L20 0',
}
const ROWS: (keyof typeof DOODLES)[][] = [
  ['hive'],
  ['long', 'short'],
  ['ball', 'glasses', 'cake'],
  ['short', 'chat', 'long', 'bike'],
  ['car', 'long', 'home', 'glasses', 'chat'],
]
const FAINT = [0, 1, 2, 2, 3] // empty cells on each side of a row
// how much of a cell is empty of honey, from the top; the rest have none until they're pointed at
const EMPTY: Record<string, string> = { '0-0': '40%', '2-1': '55%', '3-2': '30%', '4-0': '60%', '4-3': '45%' }
const CELLS = ROWS.flatMap((row, r) =>
  Array.from({ length: row.length + FAINT[r] * 2 }, (_, i) => {
    const n = i - FAINT[r]
    const x = 358 + (n - (row.length - 1) / 2) * 72
    return { x, y: 76 + r * 60, r, doodle: row[n], empty: EMPTY[`${r}-${n}`], off: Math.abs(x - 358) / 72 }
  }),
)
// The comb's lines, a zigzag over each row and one more under the last. The pencil goes from the middle to each side, and
// down and back up every wall on its way, so nothing's drawn twice.
const LINES = [...ROWS.map((row, r) => [row.length, row.length + FAINT[r] * 2]), [6, 12]].map(([full, all], r) => ({
  full: (full * 36) / 716,
  all: (all * 36) / 716,
  sides: [-1, 1].map((side) =>
    Array.from({ length: all + 1 }, (_, k) => {
      const wall = (all - k) % 2 === 0
      return `${k ? 'L' : 'M'}${358 + side * k * 36} ${r * 60 + (wall ? 56 : 36)}${wall ? 'v40v-40' : ''}`
    }).join(''),
  ),
}))

export default function Pyramid() {
  const paper = useRef<SVGSVGElement>(null)
  const [seen, setSeen] = useState(false)
  useEffect(() => {
    const watch = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        watch.disconnect()
        setSeen(true)
      },
      { threshold: 0.3 }, // on the smallest phones under 40% of it is ever on the page
    )
    watch.observe(paper.current!)
    return () => watch.disconnect()
  }, [])
  // a line that draws itself, `after` ms from when it's seen
  const line = (after: number, takes: number) => ({
    pathLength: 1,
    strokeDasharray: '1 1.1',
    className: `transition-[stroke-dashoffset] ease-soft motion-reduce:transition-none ${seen ? '' : '[stroke-dashoffset:1.05]'}`,
    style: { transitionDelay: `${after}ms`, transitionDuration: `${takes}ms` },
  })
  return (
    <div className="flex justify-center overflow-hidden">
      <svg
        ref={paper}
        width={716}
        height={344}
        viewBox="0 0 716 344"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        role="img"
        aria-label="a pencil sketch of a honeycomb pyramid, with people, a car, a bike, a cake and a ball in its cells"
        className="shrink-0 text-fg/80 max-sm:h-auto max-sm:w-[620px]"
      >
        <defs>
          <filter id="pencil" x="0" y="0" width="716" height="344" filterUnits="userSpaceOnUse">
            <feTurbulence type="fractalNoise" baseFrequency="0.03" numOctaves="2" seed="4" />
            <feDisplacementMap in="SourceGraphic" scale="6" />
          </filter>
          <clipPath id="cell">
            <path d={HEX} transform="scale(.9)" />
          </clipPath>
          <pattern id="honey" width="4" height="4" patternUnits="userSpaceOnUse">
            <path d="M0 0H3V3H0Z" fill="#f2b02c" stroke="none" />
          </pattern>
          {LINES.map(({ full, all }, r) => (
            <linearGradient key={r} id={`comb-${r}`} gradientUnits="userSpaceOnUse" x1="0" x2="716" y1="0" y2="0">
              <stop offset={0.5 - all} stopColor="currentColor" stopOpacity={r ? 0.03 : 0.6} />
              <stop offset={0.5 - full} stopColor="currentColor" stopOpacity="0.6" />
              <stop offset={0.5 + full} stopColor="currentColor" stopOpacity="0.6" />
              <stop offset={0.5 + all} stopColor="currentColor" stopOpacity={r ? 0.03 : 0.6} />
            </linearGradient>
          ))}
        </defs>
        {CELLS.map(({ x, y, r, empty }, n) => (
          <g key={n} transform={`translate(${x} ${y})`} className="group/cell">
            <path d={HEX} stroke="none" pointerEvents="all" />
            <g clipPath="url(#cell)">
              <rect
                x="-36"
                y="-40"
                width="72"
                height="80"
                fill="url(#honey)"
                stroke="none"
                style={{ '--empty': (seen && empty) || '100%', animationDelay: `${1000 + r * 110}ms` } as CSSProperties}
                // it only comes up once, and not again each time this tab is opened
                onAnimationEnd={(e) => (e.currentTarget.style.animation = 'none')}
                className={`transition-[clip-path] duration-500 ease-soft [clip-path:inset(var(--empty)_0_0)] group-hover/cell:[clip-path:inset(0_0_0)] motion-reduce:transition-none [[data-theme=night]_&]:opacity-60 ${seen && empty ? 'motion-safe:animate-[pour_1.1s_var(--ease-soft)_backwards]' : ''}`}
              />
            </g>
          </g>
        ))}
        {/* all the pencil in one go, so no two cells wobble the same way */}
        <g filter="url(#pencil)" pointerEvents="none">
          {LINES.map(({ sides }, r) => (
            <g key={r} stroke={`url(#comb-${r})`}>
              {sides.map((d) => (
                <path key={d} {...line(r * 110, 1100)} d={d} />
              ))}
            </g>
          ))}
          {CELLS.map(
            ({ x, y, r, doodle, off }, n) =>
              doodle && (
                <g key={n} transform={`translate(${x} ${y})`}>
                  {/* one stroke after another: the head, the eyes, the smile */}
                  {DOODLES[doodle].split(/(?=M)/).map((d, i) => (
                    <path key={i} {...line(350 + r * 110 + off * 60 + i * 70, 600)} d={d} />
                  ))}
                </g>
              ),
          )}
        </g>
      </svg>
    </div>
  )
}
