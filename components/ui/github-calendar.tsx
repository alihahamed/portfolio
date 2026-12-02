'use client'

import * as React from 'react'

// From componentry's github-calendar (shadcn registry), redrawn in dots. Each day is a 2 by 2 block of 4px dots, and
// how busy it was is how dark the block is, in five steps of the text colour, the way GitHub shades it. The year sits
// in a box, and a day's block is sized so 53 weeks of them fill it exactly (13px a day: 686px, the 718px column less 16px padding each side; the box is an inset ring so it takes no room).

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

function Block({ level, x, y, small = false }: { level: number; x: number; y: number; small?: boolean }) {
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
  const scroller = React.useRef<HTMLDivElement>(null)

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

  // on a narrow screen the year scrolls sideways; start at this week, not a year ago
  React.useEffect(() => {
    if (scroller.current) scroller.current.scrollLeft = scroller.current.scrollWidth
  }, [days])

  const weeks = days ? toWeeks(days) : BLANK
  // each month's name over the week its first day falls in, leaving off one too close to the end to fit
  const months = days
    ? weeks.flatMap((week, w) => {
        const first = week.find((d) => d.date.endsWith('-01'))
        return first && w < weeks.length - 2 ? [{ w, name: label(first.date, { month: 'short' }) }] : []
      })
    : []
  // the most days in a row with anything on them
  let streak = 0
  let run = 0
  for (const day of days ?? []) streak = Math.max(streak, (run = day.count ? run + 1 : 0))

  return (
    <div className={className}>
      <div
        ref={box}
        className="relative p-4 ring-1 ring-line ring-inset"
        data-why="53 weeks at 13px each comes to 686px, which is exactly the space inside the box."
      >
        {children}
        <div ref={scroller} className="overflow-x-auto [scrollbar-width:none]">
          <div className="mx-auto w-max">
            <div className="relative h-4 text-label text-muted lowercase">
              {months.map(({ w, name }) => (
                <span key={w} className="absolute top-0" style={{ left: w * DAY }}>
                  {name}
                </span>
              ))}
            </div>
            <svg
              width={(weeks.length - 1) * DAY + BLOCK}
              height={6 * DAY + BLOCK}
              className="mt-2 block"
              role="img"
              aria-label={days ? `${total} contributions on GitHub in the last year` : 'Loading GitHub contributions'}
              onMouseLeave={() => setHovered(null)}
            >
              {weeks.map((week, w) =>
                week.map((day) => {
                  const x = w * DAY
                  const y = weekday(day.date) * DAY
                  return (
                    <g
                      key={day.date}
                      onMouseEnter={(e) => {
                        if (!days || !box.current) return
                        const r = e.currentTarget.getBoundingClientRect()
                        const b = box.current.getBoundingClientRect()
                        setHovered({
                          day,
                          x: r.left - b.left + BLOCK / 2,
                          y: r.top - b.top,
                        })
                      }}
                    >
                      <rect x={x} y={y} width={DAY} height={DAY} fill="transparent" />
                      <Block level={day.level} x={x} y={y} />
                    </g>
                  )
                }),
              )}
            </svg>
          </div>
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

        <div className="mt-4 flex flex-wrap items-center justify-between gap-x-6 gap-y-2 text-label text-muted lowercase">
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
          ) : (
            <a
              href={`https://github.com/${username}`}
              target="_blank"
              rel="noreferrer"
              className="transition-colors duration-150 hover:text-fg"
            >
              {days ? `${total.toLocaleString('en')} contributions in the last year` : 'counting contributions…'} · @
              {username} ↗
            </a>
          )}
          {/* the key: the five shades, none to most */}
          <span className="flex items-center gap-2">
            less
            <svg width={4 * DAY + BLOCK} height={BLOCK} aria-hidden="true">
              {SHADES.map((_, level) => (
                <Block key={level} level={level} x={level * DAY} y={0} />
              ))}
            </svg>
            more
          </span>
        </div>
      </div>
      {/* held invisible until the count is in, so nothing below moves */}
      <p className={`mt-3 text-small ${days ? '' : 'invisible'}`}>
        longest streak: {streak} days. <span className="text-muted">consistency is still a side project.</span>
      </p>
    </div>
  )
}
