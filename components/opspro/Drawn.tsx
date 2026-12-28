'use client'

import { useEffect, useRef, useState } from 'react'
import { Signal, StoreMap, Sun, Today } from '@/components/opspro/Directions'
import Frame, { tall } from '@/components/opspro/Frame'
import { clock, DAY, stateAt, type State } from '@/components/opspro/parts'
import { Drawing, SHEET, type Name } from '@/components/opspro/Sketch'
import Pen, { type Note } from '@/components/site/Pen'

// The three directions, standing on the line at the end of their section. Each phone is first drawn in pen, and then the
// real screen comes up through the drawing; press one to go back to the drawing, and again for the screen. Point at one and
// it slides up from behind the line to show its bottom half, and the notes change to what's down there. All three are
// on the real time in Dubai, so they show what someone working there would be looking at right now.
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
            className="flex snap-x items-end gap-6 overflow-x-auto max-sm:-mx-4 max-sm:px-4 overflow-y-hidden [scrollbar-width:none] sm:h-[480px] sm:justify-between sm:gap-0 sm:overflow-visible sm:[clip-path:inset(-10rem_-1rem_0)] [&::-webkit-scrollbar]:hidden"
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
                      <Drawing name={name} height={(whole / width) * SHEET} seen={seen} says={says} />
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
