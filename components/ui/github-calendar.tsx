'use client'

import * as React from 'react'
import { useEntrance } from '@/components/site/entrance'
import { HIT } from '@/components/site/Section'

// From componentry's github-calendar (shadcn registry), redrawn in dots. Each day is a 2 by 2 block of 4px dots, and
// how busy it was is how dark the block is, in five steps of the text colour, the way GitHub shades it. The year sits
// in a box, and a day's block is sized so 53 weeks of them fill it exactly (13px a day: 686px, the 718px column less 16px padding each side; the box is an inset ring so it takes no room).
// In a box too narrow for that (a phone's), the year is split in two, the older half above the newer, so each half has
// the box's whole width and a day can be big enough to read: the same 2 by 2 block, of 3px dots with a pixel between,
// spaced to fill the width. Each half has its own month names.
//
// The first time it's scrolled to, a wave rolls through the year: each day dips, is thrown up in the pen's blue as the
// crest goes under it, and settles into its own shade, with the months' names and the count carried along.

type Day = { date: string; count: number; level: number }

const DOT = 4
const GAP = 2 // between a day's dots
const BLOCK = 2 * DOT + GAP // 10px
const DAY = BLOCK + 3 // day to day
// none, then the four quartiles
const SHADES = ['fill-fg/8', 'fill-fg/30', 'fill-fg/50', 'fill-fg/75', 'fill-fg']

// The wave: how long a day takes to ride it, and how much later it reaches the next week and the next row down, so its
// front leans.
const RIDE = 1000
const WEEK = 24
const ROW = 22
const ROLL = 53 * WEEK + 6 * ROW + RIDE

const at = (date: string) => new Date(`${date}T00:00:00Z`)
const weekday = (date: string) => at(date).getUTCDay()
const label = (date: string, opts: Intl.DateTimeFormatOptions) =>
  at(date)
    .toLocaleDateString('en', { ...opts, timeZone: 'UTC' })
    .toLowerCase()

// Sunday-started weeks, the way GitHub lays them out. The first week can be short.
function toWeeks(days: Day[]) {
  const weeks: Day[][] = []
  for (const day of days) {
    if (!weeks.length || weekday(day.date) === 0) weeks.push([])
    weeks.at(-1)!.push(day)
  }
  return weeks
}

// A blank year (53 whole weeks) to stand in while the data loads, so nothing moves when it arrives.
const BLANK = toWeeks(
  Array.from({ length: 371 }, (_, i) => ({
    date: new Date(Date.UTC(2023, 0, 1 + i)).toISOString().slice(0, 10),
    count: 0,
    level: 0,
  })),
)

function Block({ level, x, y, small }: { level: number; x: number; y: number; small: boolean }) {
  const dot = small ? 3 : DOT
  const gap = small ? 1 : GAP
  return (
    <g className={SHADES[level] ?? SHADES[0]}>
      {[0, 1].map((dx) =>
        [0, 1].map((dy) => <rect key={`${dx}${dy}`} x={x + dx * (dot + gap)} y={y + dy * (dot + gap)} width={dot} height={dot} />),
      )}
    </g>
  )
}

// How strong each shade is, the way SHADES has them.
const STRENGTH = [0.08, 0.3, 0.5, 0.75, 1]
// What the wave does to a day, by how far through its ride it is: how many px it's moved, how blue it is, and how far it's
// got from the faintest shade to its own.
const MOVE = [
  [0, 0],
  [0.18, 3],
  [0.42, -8],
  [0.66, 3],
  [0.84, -1],
  [1, 0],
]
const BLUE = [
  [0, 0],
  [0.18, 0.35],
  [0.42, 1],
  [0.85, 0],
]
const OWN = [
  [0.42, 0],
  [0.8, 1],
]
const along = (keys: number[][], t: number) => {
  const next = keys.findIndex(([at]) => at > t)
  if (next < 0) return keys.at(-1)![1]
  if (!next) return keys[0][1]
  const [[t0, a], [t1, b]] = [keys[next - 1], keys[next]]
  return a + (b - a) * (0.5 - Math.cos((Math.PI * (t - t0)) / (t1 - t0)) / 2)
}

// A row of weeks with the wave going through it, drawn over the row itself, which is hidden meanwhile. `from` is how many
// weeks of the year came before it. It has some room above and below for the days to be thrown about in.
const SPRAY = 12
function Wave({ row, from, step, small }: { row: Day[][]; from: number; step: number; small: boolean }) {
  const canvas = React.useRef<HTMLCanvasElement>(null)
  const began = React.useRef(0) // kept, so hovering over a day meanwhile doesn't send it back to the start
  const dot = small ? 3 : DOT
  const pitch = dot + (small ? 1 : GAP)
  const width = (row.length - 1) * step + pitch + dot
  const height = 6 * step + pitch + dot + 2 * SPRAY
  React.useLayoutEffect(() => {
    const el = canvas.current!
    const pen = el.getContext('2d')!
    const sharp = devicePixelRatio || 1
    el.width = Math.round(width * sharp)
    el.height = Math.round(height * sharp)
    const start = (began.current ||= performance.now())
    let raf = 0
    const draw = (now: number) => {
      const colours = getComputedStyle(el)
      const [fg, ink] = [colours.getPropertyValue('--fg'), colours.getPropertyValue('--ink')]
      pen.setTransform(sharp, 0, 0, sharp, 0, SPRAY * sharp)
      pen.clearRect(0, -SPRAY, width, height)
      row.forEach((week, w) =>
        week.forEach((day) => {
          const down = weekday(day.date)
          const t = Math.max(0, Math.min(1, (now - start - (from + w) * WEEK - down * ROW) / RIDE))
          const blue = along(BLUE, t)
          const own = STRENGTH[0] + ((STRENGTH[day.level] ?? STRENGTH[0]) - STRENGTH[0]) * along(OWN, t)
          const y = down * step + Math.round(along(MOVE, t) * sharp) / sharp
          for (const [colour, alpha] of [
            [fg, own * (1 - blue)],
            [ink, blue],
          ] as const) {
            if (!alpha) continue
            pen.fillStyle = colour
            pen.globalAlpha = alpha
            for (const dx of [0, pitch]) for (const dy of [0, pitch]) pen.fillRect(w * step + dx, y + dy, dot, dot)
          }
        }),
      )
      raf = requestAnimationFrame(draw)
    }
    draw(performance.now())
    return () => cancelAnimationFrame(raf)
  }, [row, from, step, dot, pitch, width, height])
  return <canvas ref={canvas} aria-hidden="true" className="pointer-events-none absolute left-0" style={{ top: -SPRAY, width, height }} />
}

// The count, run up from nothing while the wave rolls. The full number holds its place, so nothing beside it moves.
function Count({ total, phase }: { total: number; phase: 'still' | 'wait' | 'go' }) {
  const [n, setN] = React.useState(0)
  React.useEffect(() => {
    if (phase !== 'go') return
    const start = performance.now()
    let raf = requestAnimationFrame(function step(now) {
      const t = Math.max(0, Math.min(1, (now - start) / (ROLL - RIDE / 2))) // a frame can be stamped before the start
      setN(Math.round(total * (1 - (1 - t) ** 2)))
      if (t < 1) raf = requestAnimationFrame(step)
    })
    return () => cancelAnimationFrame(raf)
  }, [phase, total])
  return (
    <span className="inline-grid tabular-nums [&>*]:col-start-1 [&>*]:row-start-1">
      <span className={phase === 'still' ? '' : 'opacity-0'}>{total.toLocaleString('en')}</span>
      {phase !== 'still' && (
        <span aria-hidden="true" className="text-right">
          {n.toLocaleString('en')}
        </span>
      )}
    </span>
  )
}

// `children` sit in the box, for anything that lives on it (the cat).
export function GithubCalendar({
  username,
  className = '',
  children,
}: {
  username: string
  className?: string
  children?: React.ReactNode
}) {
  const [days, setDays] = React.useState<Day[] | null>(null)
  const [total, setTotal] = React.useState(0)
  const [failed, setFailed] = React.useState(false)
  const [tries, setTries] = React.useState(0)
  const [hovered, setHovered] = React.useState<{
    day: Day
    x: number
    y: number
  } | null>(null)
  const box = React.useRef<HTMLDivElement>(null)
  const phase = useEntrance(box, ROLL, { ready: days !== null || failed })
  // 0 while the full-size year fits in one row; otherwise the room there is for the year in two halves
  const [room, setRoom] = React.useState(0)
  React.useEffect(() => {
    const el = box.current!
    const fit = () => {
      const room = el.clientWidth - 32 // inside the box's 16px padding
      setRoom(room < 52 * DAY + BLOCK ? room : 0) // the year at full size is 686px
    }
    fit()
    const watch = new ResizeObserver(fit)
    watch.observe(el)
    return () => watch.disconnect()
  }, [])

  React.useEffect(() => {
    let live = true
    fetch(`https://github-contributions-api.jogruber.de/v4/${username}?y=last`)
      .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
      .then((json) => {
        if (!Array.isArray(json?.contributions)) throw new Error('unexpected response')
        if (!live) return
        setDays(json.contributions)
        setTotal(json.total?.lastYear ?? json.contributions.reduce((sum: number, d: Day) => sum + d.count, 0))
        setFailed(false)
      })
      .catch(() => live && setFailed(true))
    return () => {
      live = false
    }
  }, [username, tries])

  const weeks = days ? toWeeks(days) : BLANK
  // the year in one row, or on a narrow screen in two halves, split at the first of the month nearest the middle so
  // each row begins on a month
  const starts = weeks.flatMap((week, w) => (w > 0 && week.some((d) => d.date.endsWith('-01')) ? [w] : []))
  const split = starts.reduce((best, w) => (Math.abs(w - 26.5) < Math.abs(best - 26.5) ? w : best), starts[0] ?? 27)
  const halves = room ? [weeks.slice(0, split), weeks.slice(split)] : [weeks]
  const small = room > 0
  // a day's block and the step from one to the next: 2 by 2 of 3px dots, spaced so the longer row fills the width
  const step = small ? Math.max(8, Math.floor((room - 7) / (Math.max(...halves.map((h) => h.length)) - 1))) : DAY
  const block = small ? 7 : BLOCK
  // each month's name over the week its first day falls in, leaving off one too close to the end of its row to fit
  // A row that starts partway through a month (the first, a year back from today) is named from its first week too,
  // when the next name is far enough off not to crowd it.
  const monthsIn = (row: Day[][]) => {
    if (!days) return []
    const names = row.flatMap((week, w) => {
      const first = week.find((d) => d.date.endsWith('-01'))
      return first && w < row.length - 2 ? [{ w, name: label(first.date, { month: 'short' }) }] : []
    })
    return (names[0]?.w ?? row.length) > 3 ? [{ w: 0, name: label(row[0][0].date, { month: 'short' }) }, ...names] : names
  }
  // the most days in a row with anything on them
  let streak = 0
  let run = 0
  for (const day of days ?? []) streak = Math.max(streak, (run = day.count ? run + 1 : 0))

  return (
    <div className={className}>
      <div
        ref={box}
        className="relative p-4 ring-1 ring-line ring-inset"
        data-why="53 weeks at 13px each comes to 686px, which is exactly the space inside the box. narrower than that, the year is split into two rows of half a year, each filling the width."
      >
        {children}
        <div className="mx-auto flex w-max flex-col gap-4">
          {halves.map((row, half) => (
            <div key={half}>
              <div className="relative h-4 text-label text-muted lowercase">
                {monthsIn(row).map(({ w, name }) => (
                  <span
                    key={w}
                    className={`absolute top-0 ${phase === 'wait' ? 'opacity-0' : phase === 'go' ? 'animate-[rise_500ms_var(--ease-soft)_backwards]' : ''}`}
                    style={{
                      left: w * step,
                      animationDelay: phase === 'go' ? `${(w + (half ? split : 0)) * WEEK + 150}ms` : undefined,
                    }}
                  >
                    {name}
                  </span>
                ))}
              </div>
              <div className="relative mt-2">
                {phase === 'go' && <Wave row={row} from={half ? split : 0} step={step} small={small} />}
                <svg
                  width={(row.length - 1) * step + block}
                  height={6 * step + block}
                  className={`block ${phase === 'go' ? 'opacity-0' : ''}`}
                  role={half ? 'presentation' : 'img'}
                  aria-label={
                    half ? undefined : days ? `${total} contributions on GitHub in the last year` : 'Loading GitHub contributions'
                  }
                  onMouseLeave={() => setHovered(null)}
                >
                  {row.map((week, w) =>
                    week.map((day) => {
                      const x = w * step
                      const y = weekday(day.date) * step
                      return (
                        <g
                          key={day.date}
                          onMouseEnter={(e) => {
                            if (!days || !box.current) return
                            const r = e.currentTarget.getBoundingClientRect()
                            const b = box.current.getBoundingClientRect()
                            setHovered({
                              day,
                              x: r.left - b.left + block / 2,
                              y: r.top - b.top,
                            })
                          }}
                        >
                          <rect x={x} y={y} width={step} height={step} fill="transparent" />
                          <Block level={phase === 'wait' ? 0 : day.level} x={x} y={y} small={small} />
                        </g>
                      )
                    }),
                  )}
                </svg>
              </div>
            </div>
          ))}
        </div>

        {/* the site's tooltip: the page turned inside out, 4px above the day. Outside the scroller, so it isn't clipped. */}
        {hovered && (
          <span
            key={hovered.day.date}
            className="pointer-events-none absolute z-10 origin-bottom -translate-x-1/2 -translate-y-full bg-fg px-2 py-1 text-label whitespace-nowrap text-bg lowercase transition-[opacity,scale] duration-[125ms] ease-out starting:scale-[0.97] starting:opacity-0"
            style={{ left: hovered.x, top: hovered.y - 4 }}
          >
            {hovered.day.count || 'no'} contribution
            {hovered.day.count === 1 ? '' : 's'} on {label(hovered.day.date, { month: 'short', day: 'numeric' })}
          </span>
        )}

        {/* Under the year: how many, where it's from, and the key to the shades. On one line when the year is; on a
            narrow screen the count gets a line of its own, and under it the key and the handle sit at the graph's two
            edges. */}
        <div
          className={`mt-4 text-label text-muted lowercase ${small ? 'flex flex-col gap-2' : 'flex flex-wrap items-center justify-between gap-x-6 gap-y-2'}`}
        >
          {failed ? (
            <span>
              couldn&apos;t reach github just now.{' '}
              <button
                type="button"
                onClick={() => setTries((n) => n + 1)}
                className="cursor-pointer text-fg underline decoration-line underline-offset-4"
              >
                try again
              </button>
            </span>
          ) : small ? (
            <span>
              {days ? (
                <>
                  <Count total={total} phase={phase} /> contributions in the last year
                </>
              ) : (
                'counting contributions…'
              )}
            </span>
          ) : (
            <a
              href={`https://github.com/${username}`}
              target="_blank"
              rel="noreferrer"
              className="transition-colors duration-150 hover:text-fg"
            >
              {days ? (
                <>
                  <Count total={total} phase={phase} /> contributions in the last year
                </>
              ) : (
                'counting contributions…'
              )}{' '}
              · @{username} ↗
            </a>
          )}
          <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2">
            {/* the key: the five shades, none to most */}
            <span className="flex items-center gap-2">
              less
              <svg width={4 * step + block} height={block} aria-hidden="true">
                {SHADES.map((_, level) => (
                  <Block key={level} level={level} x={level * step} y={0} small={small} />
                ))}
              </svg>
              more
            </span>
            {small && !failed ? (
              <a
                href={`https://github.com/${username}`}
                target="_blank"
                rel="noreferrer"
                className={`${HIT} relative whitespace-nowrap transition-colors duration-150 hover:text-fg`}
              >
                @{username} ↗
              </a>
            ) : null}
          </div>
        </div>
      </div>
      {/* held invisible until the count is in, so nothing below moves */}
      <p className={`mt-3 text-small ${days ? '' : 'invisible'}`}>
        longest streak: {streak} days. <span className="text-muted">consistency is still a side project.</span>
      </p>
    </div>
  )
}
