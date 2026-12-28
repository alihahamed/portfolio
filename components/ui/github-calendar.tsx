'use client'

import * as React from 'react'
import { HIT } from '@/components/site/Section'

// From componentry's github-calendar (shadcn registry), redrawn in dots. Each day is a 2 by 2 block of 4px dots, and
// how busy it was is how dark the block is, in five steps of the text colour, the way GitHub shades it. The year sits
// in a box, and a day's block is sized so 53 weeks of them fill it exactly (13px a day: 686px, the 718px column less 16px padding each side; the box is an inset ring so it takes no room).
// In a box too narrow for that (a phone's), the year is split in two, the older half above the newer, so each half has
// the box's whole width and a day can be big enough to read: the same 2 by 2 block, of 3px dots with a pixel between,
// spaced to fill the width. Each half has its own month names.

type Day = { date: string; count: number; level: number }

const DOT = 4
const GAP = 2 // between a day's dots
const BLOCK = 2 * DOT + GAP // 10px
const DAY = BLOCK + 3 // day to day
// none, then the four quartiles
const SHADES = ['fill-fg/8', 'fill-fg/30', 'fill-fg/50', 'fill-fg/75', 'fill-fg']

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
        [0, 1].map((dy) => (
          <rect key={`${dx}${dy}`} x={x + dx * (dot + gap)} y={y + dy * (dot + gap)} width={dot} height={dot} />
        )),
      )}
    </g>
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
                  <span key={w} className="absolute top-0" style={{ left: w * step }}>
                    {name}
                  </span>
                ))}
              </div>
              <svg
                width={(row.length - 1) * step + block}
                height={6 * step + block}
                className="mt-2 block"
                role={half ? 'presentation' : 'img'}
                aria-label={half ? undefined : days ? `${total} contributions on GitHub in the last year` : 'Loading GitHub contributions'}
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
                        <Block level={day.level} x={x} y={y} small={small} />
                      </g>
                    )
                  }),
                )}
              </svg>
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
            <span>{days ? `${total.toLocaleString('en')} contributions in the last year` : 'counting contributions…'}</span>
          ) : (
            <a href={`https://github.com/${username}`} target="_blank" rel="noreferrer" className="transition-colors duration-150 hover:text-fg">
              {days ? `${total.toLocaleString('en')} contributions in the last year` : 'counting contributions…'} · @{username} ↗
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
              <a href={`https://github.com/${username}`} target="_blank" rel="noreferrer" className={`${HIT} relative whitespace-nowrap transition-colors duration-150 hover:text-fg`}>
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
