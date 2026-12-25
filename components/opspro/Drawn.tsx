'use client'

import { useEffect, useRef, useState } from 'react'
import { Signal, StoreMap, Sun, Today } from '@/components/opspro/Directions'
import Frame, { tall } from '@/components/opspro/Frame'
import { clock, DAY, stateAt, type State } from '@/components/opspro/parts'
import Pen, { type Note } from '@/components/site/Pen'

// The three directions, standing on the line at the end of their section. Each phone is first drawn in pen, and then the
// real screen comes up through the drawing; press one to go back to the drawing, and again for the screen. Point at one and
// it slides up from behind the line to show its bottom half, and the notes change to what's down there. All three are
// on the real time in Dubai, so they show what someone working there would be looking at right now.
const FULL = 402

const HEADER =
  'M34 74a10 10 0 1 0 .1 0M50 74a10 10 0 1 0 .1 0M78 86H172M360 64a20 20 0 1 0 .1 0M360 76a6 6 0 1 0 .1 0M349 97C351 87 370 87 372 97'
const NOTCH = 'M160 14H242C262 14 262 44 242 44H160C140 44 140 14 160 14'
const NAV =
  'M52 784H350C394 784 394 848 350 848H52C8 848 8 784 52 784M74 822V806L87 796L100 806V822ZM188 800H214V822H188ZM188 808H214M302 820C306 812 304 798 315 798C326 798 324 812 328 820Z'
// each drawing: its lines, in the order they're drawn, and its big number
const DRAWINGS = {
  signal: {
    lines: [
      'M38 122H140C158 122 158 156 140 156H38C20 156 20 122 38 122M38 139a5 5 0 1 0 .1 0',
      'M26 322H374V366H26ZM61 322V366M96 322V366M131 322V366M166 322V366M200 322V366M235 322V366M270 322V366M305 322V366M340 322V366',
      'M30 364L58 326M40 366L61 338M64 364L93 326M75 366L96 338M99 364L112 346',
      'M26 300H190M26 392H62M340 392H374M26 440H150M26 466H210',
      'M250 520L390 380M210 530L396 344M300 530L396 434M20 520L60 480M110 540L160 490',
      'M0 560C0 530 14 526 34 526H368C388 526 402 530 402 560',
      'M48 548H170C194 548 194 604 170 604H48C24 604 24 548 48 548M230 548H354C378 548 378 604 354 604H230C206 604 206 548 230 548M72 576H146M254 576H330M90 628H312',
      'M24 664H190M46 706a19 19 0 1 0 .1 0M98 706a19 19 0 1 0 .1 0M150 706a19 19 0 1 0 .1 0M202 706a19 19 0 1 0 .1 0M254 706a19 19 0 1 0 .1 0M306 706a19 19 0 1 0 .1 0M358 706a19 19 0 1 0 .1 0',
      NAV,
    ],
    text: { x: 26, y: 270, size: 122 },
  },
  map: {
    lines: [
      'M0 200L402 60M0 380L402 210M60 60L190 430M250 40L372 400',
      'M196 150a112 112 0 1 0 .1 0',
      'M196 235C168 235 164 268 196 300C228 268 224 235 196 235M196 252a8 8 0 1 0 .1 0',
      'M0 462C0 432 14 430 34 430H368C388 430 402 432 402 462M180 446H222',
      'M24 474H110M300 474H376M24 566H240',
      'M42 592H172C196 592 196 646 172 646H42C18 646 18 592 42 592M232 592H360C384 592 384 646 360 646H232C208 646 208 592 232 592M66 619H148M254 619H338',
      'M100 674H300M22 706H380M24 734H290',
      NAV,
    ],
    text: { x: 22, y: 546, size: 72 },
  },
  'sun path': {
    lines: [
      'M24 404C28 90 374 90 378 404',
      'M8 404H394',
      'M76 226a20 20 0 1 0 .1 0M76 214V200M108 246H122M44 246H30M99 223L109 213M53 223L43 213M99 269L108 279',
      'M250 120C254 100 284 100 288 116C306 112 310 134 294 136H246C230 136 232 118 250 120',
      'M148 378H254M20 428H70M330 428H382',
      'M0 492C0 460 14 456 34 456H368C388 456 402 460 402 492M24 492H140M24 520H200',
      'M48 552H170C194 552 194 608 170 608H48C24 608 24 552 48 552M230 552H354C378 552 378 608 354 608H230C206 608 206 552 230 552M72 580H146M254 580H330M90 632H312',
      'M24 668H190M32 730a14 16 0 0 1 28 0M84 730a14 16 0 0 1 28 0M136 730a14 16 0 0 1 28 0M188 730a14 16 0 0 1 28 0M240 730a14 16 0 0 1 28 0M292 730a14 16 0 0 1 28 0M344 730a14 16 0 0 1 28 0',
      NAV,
    ],
    text: { x: 112, y: 336, size: 88 },
  },
}
type Name = keyof typeof DRAWINGS

function Drawing({ name, height, seen, says }: { name: Name; height: number; seen: boolean; says: string }) {
  const { lines, text } = DRAWINGS[name]
  return (
    <svg
      viewBox={`-9 -9 ${FULL + 18} ${height}`}
      fill="none"
      stroke="currentColor"
      strokeWidth="2.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="absolute inset-0 size-full text-ink"
    >
      {/* no hand draws a straight line */}
      <filter id={`hand-${name.length}`} x="-5%" y="-5%" width="110%" height="110%">
        <feTurbulence type="fractalNoise" baseFrequency="0.012" numOctaves="2" seed={name.length} />
        <feDisplacementMap in="SourceGraphic" scale="11" />
        {/* which leaves the edges ragged, so soften them and sharpen them again */}
        <feGaussianBlur stdDeviation="1" />
        <feComponentTransfer>
          <feFuncA type="linear" slope="2.6" intercept="-0.55" />
        </feComponentTransfer>
      </filter>
      <g filter={`url(#hand-${name.length})`}>
        {[
          `M64 3H338C380 3 399 20 399 64V${height - 82}C399 ${height - 38} 380 ${height - 21} 338 ${height - 21}H64C22 ${height - 21} 3 ${height - 38} 3 ${height - 82}V64C3 20 22 3 64 3`,
          `${NOTCH}${HEADER}`,
          ...lines,
        ].map((d, n) => (
          <path
            key={d}
            d={d}
            pathLength={1}
            strokeDasharray="1 1.1"
            className={`transition-[stroke-dashoffset,opacity] duration-500 ease-out motion-reduce:transition-none ${seen ? '' : 'opacity-0 [stroke-dashoffset:1]'}`}
            style={{ transitionDelay: `${n * 170}ms` }}
          />
        ))}
        <text
          x={text.x}
          y={text.y}
          stroke="none"
          fill="currentColor"
          className={`font-hand transition-opacity delay-700 duration-300 ${seen ? '' : 'opacity-0'}`}
          style={{ fontSize: text.size }}
        >
          {says}
        </text>
      </g>
    </svg>
  )
}

const IDEAS: { name: Name; width: number; height: number; what: string }[] = [
  {
    name: 'signal',
    width: 216,
    height: 300,
    what: 'one giant colour. you can read it from the other end of the aisle. so can your manager.',
  },
  {
    name: 'map',
    width: 246,
    height: 384,
    what: 'you can only clock in near your store, so it starts with the store. no clocking in from bed.',
  },
  { name: 'sun path', width: 216, height: 300, what: 'you’re the sun. 8 pm is sunset. i got a bit carried away.' },
]
// what's worth pointing at on each: at the top while they stand there, and at the bottom of the one that's been pulled up
const TOPS: Note[] = [
  {
    says: 'signal goes orange on your break, so people leave you alone',
    at: [-212, 250, 148],
    draw: 'M-52 286C-34 280 -18 284 -4 296M-4 296L-6 286M-4 296L-14 295',
  },
  {
    says: 'the map won',
    at: [794, 40, 130],
    draw: 'M786 52C670 26 560 40 492 104M492 104L494 93M492 104L503 101',
  },
  {
    says: 'the dot on the path is the real sunset. nobody asked',
    at: [794, 260, 140],
    draw: 'M786 276C750 268 722 272 700 286M700 286L704 276M700 286L711 287',
  },
]
const BOTTOMS: Record<Name, Note> = {
  signal: {
    says: 'everything you press is down here, because that’s where thumbs live',
    at: [-212, 268, 148],
    draw: 'M-52 304C-34 298 -18 298 -4 306M-4 306L-8 297M-4 306L-14 308',
  },
  map: {
    says: 'tomorrow’s shift, so you can start dreading it early',
    at: [794, 30, 140],
    draw: 'M786 52C640 8 496 24 493 190C492 260 494 320 489 366M489 366L484 356M489 366L496 358',
  },
  'sun path': {
    says: 'the week is seven tiny sunsets. i did say carried away',
    at: [794, 344, 148],
    draw: 'M786 372C764 366 742 368 724 380M724 380L728 370M724 380L735 381',
  },
}

const IN_DUBAI = { timeZone: 'Asia/Dubai' } as const
const dubai = () => {
  const now = new Date()
  const parts = new Intl.DateTimeFormat('en-GB', {
    hour: 'numeric',
    minute: 'numeric',
    hourCycle: 'h23',
    ...IN_DUBAI,
  }).formatToParts(now)
  const of = (type: string) => Number(parts.find((part) => part.type === type)!.value)
  // its day as a date of its own, to count the week from
  const day = new Date(`${now.toLocaleDateString('en-CA', IN_DUBAI)}T12:00:00Z`)
  const at = (day.getUTCDay() + 6) % 7
  return {
    t: of('hour') * 60 + of('minute'),
    week: {
      today: now
        .toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', ...IN_DUBAI })
        .replace(',', ''),
      dates: Array.from({ length: 7 }, (_, i) => new Date(day.getTime() + (i - at) * 86400000).getUTCDate()),
      at,
    },
  }
}
const DOING: Record<State, (t: number) => string> = {
  before: (t) => (t < 360 ? 'so you’d be asleep' : 'so you’d be on your way in'),
  on: () => 'so you’d be on shift',
  break: () => 'so you’d be on your break',
  done: () => 'so you’d be home by now',
  off: () => '',
}

export default function Drawn() {
  const [{ t, week }, setNow] = useState({
    t: 745,
    week: { today: 'Thu 24 Dec', dates: [21, 22, 23, 24, 25, 26, 27], at: 3 },
  })
  const [real, setReal] = useState(false) // whether that's the time there yet, or only what the server drew
  const [seen, setSeen] = useState(false)
  const [inked, setInked] = useState<Name[]>([])
  const [up, setUp] = useState<Name | null>(null)
  const box = useRef<HTMLDivElement>(null)
  const state = stateAt(t)
  // the big number in the drawings, the same as on the screens while there is one
  const worked = t - DAY.in
  const says = state === 'on' ? `${Math.floor(worked / 60)}h ${worked % 60}m` : '2h 23m'

  useEffect(() => {
    const look = () => {
      setNow(dubai())
      setReal(true)
    }
    const first = setTimeout(look)
    const every = setInterval(look, 10_000)
    return () => {
      clearTimeout(first)
      clearInterval(every)
    }
  }, [])

  useEffect(() => {
    const timers: number[] = []
    const strip = box.current!
    strip.scrollLeft = (strip.scrollWidth - strip.clientWidth) / 2 // on a phone, start on the one in the middle
    const watch = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        watch.disconnect()
        setSeen(true)
        const still = matchMedia('(prefers-reduced-motion: reduce)').matches
        IDEAS.forEach(({ name }, n) =>
          timers.push(window.setTimeout(() => setInked((on) => [...on, name]), still ? 0 : 2300 + n * 500)),
        )
      },
      { threshold: 0.4 },
    )
    watch.observe(strip)
    return () => {
      watch.disconnect()
      timers.forEach(clearTimeout)
    }
  }, [])

  const notes = [
    ...TOPS.map((note) => ({ ...note, off: up !== null })),
    ...IDEAS.map(({ name }) => ({ ...BOTTOMS[name], off: up !== name })),
  ]
  const screens: Record<Name, React.ReactNode> = {
    signal: <Signal t={t} state={state} />,
    map: <StoreMap t={t} state={state} />,
    'sun path': <Sun t={t} state={state} />,
  }
  return (
    <Today value={week}>
      <p className="mt-3 max-w-lg text-body text-pretty">
        they’re on dubai time, so this is what you’d see if you worked there.{' '}
        <span className={`transition-opacity duration-300 ${real ? '' : 'opacity-0'}`}>
          it’s {clock(t).toLowerCase()}, {DOING[state](t)}.
        </span>{' '}
        <span className="pointer-coarse:hidden">point at one to pull it up. </span>press one to see the sketch.
      </p>
      <div className="mt-14">
        <Pen notes={notes} size={[720, 480]}>
          <div
            ref={box}
            className="flex snap-x items-end gap-6 overflow-x-auto overflow-y-hidden [scrollbar-width:none] sm:h-[480px] sm:justify-between sm:gap-0 sm:overflow-visible sm:[clip-path:inset(-10rem_-1rem_0)] [&::-webkit-scrollbar]:hidden"
          >
            {IDEAS.map(({ name, width, height, what }) => {
              const on = inked.includes(name)
              const whole = tall(width)
              return (
                <figure
                  key={name}
                  onPointerEnter={(e) => e.pointerType === 'mouse' && setUp(name)}
                  onPointerLeave={() => setUp(null)}
                  className={`relative shrink-0 snap-center transition-opacity duration-300 ${up && up !== name ? 'opacity-40' : ''} ${up === name ? 'z-20' : ''}`}
                  style={{ width }}
                >
                  <figcaption className="mb-4 text-small text-pretty">
                    <button
                      type="button"
                      aria-pressed={!on}
                      aria-label={`${name}, as a sketch`}
                      onClick={() => setInked((all) => (on ? all.filter((other) => other !== name) : [...all, name]))}
                      className="cursor-pointer font-medium after:absolute after:inset-0 after:z-10"
                    >
                      {name}
                    </button>
                    <span className="block text-muted">{what}</span>
                  </figcaption>
                  <div style={{ height }}>
                    <div
                      className="relative bg-bg transition-[translate] duration-600 ease-soft motion-reduce:transition-none"
                      style={{
                        height: whole,
                        borderRadius: width * 0.15,
                        translate: `0 ${up === name ? height - whole - 14 : 0}px`,
                      }}
                    >
                      <Drawing name={name} height={(whole / width) * (FULL + 18)} seen={seen} says={says} />
                      <Frame
                        width={width}
                        t={t}
                        className={`transition-opacity duration-500 ease-soft ${on ? '' : 'opacity-0'}`}
                      >
                        {screens[name]}
                      </Frame>
                    </div>
                  </div>
                </figure>
              )
            })}
          </div>
        </Pen>
      </div>
    </Today>
  )
}
