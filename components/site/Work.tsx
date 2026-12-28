'use client'

import Image from 'next/image'
import { useEffect, useRef, useState } from 'react'
import Section, { HIT } from '@/components/site/Section'
import Viewer, { fetchAhead, type Picked, type Piece } from '@/components/site/Viewer'

// Selected work as a gallery, all of it always on show. Each piece is a plate (a photograph of the real thing on a
// screen, in public/work/plates) with two lines under it: what it is, and what it's for. The sizes say what matters
// most, and wide and narrow plates swap sides from row to row. Clicking a plate shows it large (Viewer.tsx).

// Every piece, by the name of its plate. Pieces with the same `client` are tabs beside each other in the large view. The
// WokeWorks sites and ADX show every section of the page, top to bottom, each once it has finished arriving.
const shots = (name: string, order: (number | string)[]) => order.map((n) => `${name}-${n}`)
const upTo = (last: number) => Array.from({ length: last }, (_, i) => i + 1)
// the websites at phone size, by plate: how many screenshots each has
const small = (id: string, count: number) => shots(`${id}-phone`, upTo(count))
const WORK = {
  'wokeworks-ascii': {
    small: small('wokeworks-ascii', 7),
    client: 'wokeworks',
    part: 'ascii',
    video: true,
    stack: 'next.js, typescript, tailwind, gsap',
    shots: shots('wokeworks-ascii', upTo(7)),
  },
  'wokeworks-blue': {
    small: small('wokeworks-blue', 8),
    client: 'wokeworks',
    part: 'blue',
    video: true,
    stack: 'next.js, typescript, tailwind, gsap',
    shots: shots('wokeworks-blue', upTo(9)),
  },
  'wokeworks-eye': {
    small: small('wokeworks-eye', 8),
    client: 'wokeworks',
    part: 'eye',
    video: true,
    stack: 'next.js, typescript, tailwind, gsap',
    shots: shots('wokeworks-eye', upTo(8)),
  },
  adx: { client: 'adx', part: 'website', video: true, shots: shots('adx', upTo(13)) },
  // the hero's live map, the weekly roster, the selfie check and the month-end report
  'opspro-site': {
    client: 'opspro',
    part: 'website',
    video: true,
    stack: 'next.js, typescript, gsap',
    shots: shots('opspro', [1, 2, 3, 4]),
  },
  // home on shift, before it, on a break and done, then the week, notifications, documents, profile and the welcome
  'opspro-app': {
    client: 'opspro',
    part: 'app',
    phone: true,
    stack: 'expo, react, typescript',
    shots: [...shots('opspro/map', ['on', 'before', 'break', 'done', 'week']), ...shots('opspro-app', [6, 9, 8, 1])],
  },
  'ourhive-site': {
    client: 'ourhive',
    part: 'website',
    video: true,
    stack: 'eleventy, tailwind, gsap',
    shots: shots('ourhive', [1, 2, 3, 4]),
  },
  // the welcome screen, home, chats, one group's chat, posts, the marketplace, the map, the assistant, people and you
  'ourhive-app': {
    client: 'ourhive',
    part: 'app',
    phone: true,
    stack: 'react, typescript, capacitor, supabase',
    shots: shots('ourhive-app', upTo(10)),
  },
  // the morning view, the inbox of people nobody has answered, the assistant open beside it, and a lead's whatsapp
  // thread (all demo data)
  stafford: {
    client: 'stafford',
    part: 'sales os',
    stack: 'next.js, typescript, tailwind',
    shots: shots('stafford', [1, 2, 3, 4]),
  },
  findmyatma: {
    client: 'findmyatma',
    part: 'app',
    phone: true,
    stack: 'expo, react, typescript',
    shots: shots('findmyatma', [1, 2, 3, 4, 5, 6]),
  },
} satisfies Record<string, Piece>
type Id = keyof typeof WORK

// One plate. The first time it scrolls into view it is drawn small, one pixel per dot, on a veil over itself, and the
// veil fades to leave the real picture. `className` gives it its shape.
function Plate({ id, className, onPick }: { id: Id; className: string; onPick: (id: Id) => void }) {
  const picture = useRef<HTMLImageElement>(null)
  const veil = useRef<HTMLSpanElement>(null)
  const dots = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const img = picture.current
    const canvas = dots.current
    if (!img || !canvas || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const arrive = () => {
      const cols = Math.ceil(img.clientWidth / 4)
      const rows = Math.ceil(img.clientHeight / 4)
      if (!cols || !rows) return
      canvas.width = cols
      canvas.height = rows
      canvas.style.width = `${cols * 4}px`
      canvas.style.height = `${rows * 4}px`
      canvas.getContext('2d')!.drawImage(img, 0, 0, cols, rows)
      // held as dots for a moment, then gone, quickly and easing out
      veil.current?.animate([{ opacity: 1 }, { opacity: 1, offset: 0.35 }, { opacity: 0 }], {
        duration: 700,
        easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
      })
    }
    const seen = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return
      seen.disconnect()
      if (img.complete) arrive()
      else img.addEventListener('load', arrive, { once: true })
    })
    seen.observe(img)
    return () => {
      seen.disconnect()
      img.removeEventListener('load', arrive)
    }
  }, [])

  return (
    <button
      type="button"
      aria-label={`${WORK[id].client} ${WORK[id].part}: see it large`}
      data-plate={id}
      onPointerEnter={() => fetchAhead([WORK[id].shots[0]])}
      onFocus={() => fetchAhead([WORK[id].shots[0]])}
      onClick={() => onPick(id)}
      className={`group relative block w-full cursor-zoom-in overflow-hidden transition-opacity duration-200 active:opacity-80 ${className}`}
    >
      <Image
        ref={picture}
        src={`/work/plates/${id}.webp`}
        alt=""
        fill
        unoptimized
        className="object-cover transition-[scale] duration-600 ease-soft motion-safe:group-hover:scale-[1.02]"
      />
      <span ref={veil} aria-hidden="true" className="pointer-events-none absolute inset-0 bg-bg opacity-0">
        <canvas ref={dots} className="dots" />
      </span>
    </button>
  )
}

// The two lines under a plate: its name, which part of it this is and, at the far end, its status or a link; then what
// it's for.
function Caption({
  name,
  part,
  what,
  children,
}: {
  name: string
  part: string
  what: string
  children?: React.ReactNode
}) {
  return (
    <div className="mt-2.5">
      <h3 className="flex items-baseline gap-2 text-body">
        <span className="font-medium">{name}</span>
        <span className="text-small text-muted">{part}</span>
        <span className="ml-auto text-small whitespace-nowrap text-muted">{children}</span>
      </h3>
      <p className="text-small text-pretty text-muted">{what}</p>
    </div>
  )
}

const WIDE = 'aspect-[448/372]'
const TALL = 'aspect-[260/372]'
const ROW = 'grid gap-x-3 gap-y-8'

export default function Work() {
  const [picked, setPicked] = useState<Picked<Id> | null>(null)
  // on a phone a website opens at phone size, since that's the one that fits
  const view = (id: Id) => setPicked({ id, n: 0, open: true, small: matchMedia('(max-width: 639px)').matches })

  return (
    <Section id="work" label="Selected work">
      <div className="grid gap-10">
        {/* one site designed three ways, so three plates share a caption. Pointing at a name there dims the other two. */}
        <div className="rise [--i:13] pointer-fine:has-[[data-for=wokeworks-ascii]:hover]:[&_[data-plate]:not([data-plate=wokeworks-ascii])]:opacity-35 pointer-fine:has-[[data-for=wokeworks-blue]:hover]:[&_[data-plate]:not([data-plate=wokeworks-blue])]:opacity-35 pointer-fine:has-[[data-for=wokeworks-eye]:hover]:[&_[data-plate]:not([data-plate=wokeworks-eye])]:opacity-35">
          <div
            data-why="one site designed three ways, so the three pictures sit together as one block and share a caption."
            className="grid grid-cols-2 gap-3 sm:aspect-[720/549] sm:grid-cols-[475fr_233fr] sm:grid-rows-2"
          >
            <Plate
              id="wokeworks-ascii"
              onPick={view}
              className="col-span-2 aspect-[433/500] sm:col-span-1 sm:row-span-2 sm:aspect-auto sm:h-full"
            />
            <Plate id="wokeworks-blue" onPick={view} className="aspect-[433/500] sm:aspect-auto sm:h-full" />
            <Plate id="wokeworks-eye" onPick={view} className="aspect-[433/500] sm:aspect-auto sm:h-full" />
          </div>
          <Caption
            name="wokeworks"
            part="website"
            what="a marketing studio that runs ads and builds ai agents, designed three ways"
          >
            <span className="flex gap-3">
              {(['wokeworks-ascii', 'wokeworks-blue', 'wokeworks-eye'] as const).map((id) => (
                <button
                  key={id}
                  type="button"
                  data-for={id}
                  onClick={() => view(id)}
                  className={`${HIT} relative cursor-pointer transition-colors duration-150 hover:text-fg`}
                >
                  {WORK[id].part}
                </button>
              ))}
            </span>
          </Caption>
        </div>

        <div>
          <Plate id="adx" onPick={view} className="aspect-[1440/1083]" />
          <Caption name="adx" part="website" what="wokeworks’ ai ad platform">
            launching soon
          </Caption>
        </div>

        {/* WokeWorks' clients carry the credit in their line, with no links to their work */}
        <div
          data-why="wide and narrow pictures swap sides from one row to the next, so the page has a rhythm without leaving the column."
          className={`${ROW} sm:grid-cols-[minmax(0,448fr)_minmax(0,260fr)]`}
        >
          <div>
            <Plate id="opspro-site" onPick={view} className={WIDE} />
            <Caption
              name="opspro"
              part="website"
              what="attendance, rosters and pay for shift teams in the uae · built at wokeworks"
            />
          </div>
          <div>
            <Plate id="opspro-app" onPick={view} className={TALL} />
            <Caption name="opspro" part="app" what="for the people on shift" />
          </div>
        </div>

        <div className={`${ROW} sm:grid-cols-[minmax(0,260fr)_minmax(0,448fr)]`}>
          <div className="sm:order-last">
            <Plate id="ourhive-site" onPick={view} className={WIDE} />
            <Caption name="ourhive" part="website" what="a community app for schools, teams and neighbourhoods">
              <a
                href="https://ourhive.ai"
                target="_blank"
                rel="noreferrer"
                className={`${HIT} relative transition-colors duration-150 hover:text-fg`}
              >
                visit ↗
              </a>
            </Caption>
          </div>
          <div>
            <Plate id="ourhive-app" onPick={view} className={TALL} />
            <Caption name="ourhive" part="app" what="ios and android">
              in testflight
            </Caption>
          </div>
        </div>

        <div className={`${ROW} sm:grid-cols-[minmax(0,448fr)_minmax(0,260fr)]`}>
          <div>
            <Plate id="stafford" onPick={view} className={WIDE} />
            <Caption
              name="stafford"
              part="sales os"
              what="a lead desk that revives dormant mba enquiries · built at wokeworks"
            />
          </div>
          <div>
            <Plate id="findmyatma" onPick={view} className={TALL} />
            <Caption name="findmyatma" part="app" what="matchmaking by numerology and personality">
              in development
            </Caption>
          </div>
        </div>
      </div>

      {/* nothing of it, and so none of its files, is in the page until a plate has been clicked */}
      {picked && <Viewer pieces={WORK} picked={picked} onChange={setPicked} />}
    </Section>
  )
}
