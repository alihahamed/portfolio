'use client'

import { useEffect, useRef, useState } from 'react'

// A picture marked up by hand, the way the front page is beside Ali's name: a few words out in the margins of the sheet,
// each with an arrow in to what it's about. They draw themselves in the first time the picture is seen. Places are in the
// picture's own units (`size`), so a place left of 0 or past its width is out in a margin. Where the screen has no margins
// to write in, the words go under the picture.
// `off` keeps one back until what it's about can be seen.
export type Note = { says: string; at: [x: number, y: number, width: number]; draw: string; off?: boolean }

const INK = { light: '#2b4acb', dark: '#a9b8ff' } // the pen, on a picture that's always light or always dark

export default function Pen({
  notes,
  size = [1440, 900],
  on,
  away = false,
  children,
}: {
  notes: Note[]
  size?: [number, number]
  on?: keyof typeof INK // what the picture is, if it doesn't follow the page's theme
  away?: boolean // the picture isn't showing what they're about just now
  children: React.ReactNode
}) {
  const box = useRef<HTMLDivElement>(null)
  const [seen, setSeen] = useState(false)
  useEffect(() => {
    const watch = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        watch.disconnect()
        setSeen(true)
      },
      { threshold: 0.45 },
    )
    watch.observe(box.current!)
    return () => watch.disconnect()
  }, [])
  const [w, h] = size
  // they come one after another the first time, and at once after that
  const [told, setTold] = useState(false)
  useEffect(() => {
    if (!seen) return
    const all = setTimeout(() => setTold(true), 2500)
    return () => clearTimeout(all)
  }, [seen])
  const wait = (n: number, more = 0) => ({ transitionDelay: told ? '0ms' : seen ? `${200 + n * 450 + more}ms` : '0ms' })
  const lines = notes.map(({ says, draw, off }, n) => (
    <path
      key={says}
      d={draw}
      pathLength={1}
      strokeDasharray="1 1.1"
      vectorEffect="non-scaling-stroke"
      className={`transition-[stroke-dashoffset,opacity] duration-600 ease-out motion-reduce:transition-none ${seen && !off ? '' : 'opacity-0 [stroke-dashoffset:1]'}`}
      style={wait(n, 150)}
    />
  ))
  return (
    <figure>
      <div ref={box} className="relative">
        {children}
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 z-10 text-ink transition-opacity duration-200 max-xl:hidden ${away ? 'opacity-0' : ''}`}
        >
          {/* once for the margins and once for the picture, in the pen that shows up on each */}
          {(['margins', 'picture'] as const).map((where) => (
            <svg
              key={where}
              viewBox={`0 0 ${w} ${h}`}
              fill="none"
              stroke="currentColor"
              strokeWidth="1.25"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="absolute inset-0 size-full overflow-visible"
              style={
                where === 'picture'
                  ? { clipPath: 'inset(0)', color: on && INK[on] }
                  : {
                      clipPath:
                        'polygon(evenodd, -60% -20%, 160% -20%, 160% 120%, -60% 120%, -60% -20%, 0 0, 100% 0, 100% 100%, 0 100%, 0 0)',
                    }
              }
            >
              {lines}
            </svg>
          ))}
          {notes.map(({ says, at: [x, y, width], off }, n) => (
            <p
              key={says}
              className={`absolute font-hand text-note transition-opacity duration-300 motion-reduce:transition-none ${x < 0 ? 'text-right' : ''} ${seen && !off ? '' : 'opacity-0'}`}
              style={{
                left: `${(x / w) * 100}%`,
                top: `${(y / h) * 100}%`,
                width: `${(width / w) * 100}%`,
                ...wait(n),
              }}
            >
              {says}
            </p>
          ))}
        </div>
      </div>
      <figcaption className="xl:sr-only">
        <ul className="grid gap-1.5 px-4 pt-4 pb-6 font-hand text-note text-ink sm:px-6">
          {notes.map(({ says, off }) => !off && <li key={says}>{says}</li>)}
        </ul>
      </figcaption>
    </figure>
  )
}
