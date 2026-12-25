'use client'

import { Barlow_Condensed, Figtree, Nunito } from 'next/font/google'
import { createContext, use, useEffect, useRef, useState } from 'react'
import { clock, DAY, glide, Icon, stateAt, type State } from '@/components/opspro/parts'

// The three directions for the OpsPro home screen, side by side and all on the same clock, standing on the line at the
// end of their section. One has its colours, the map to begin with, and the others wait in grey until you press
// them. Each is drawn from the time alone, after the original designs (402 points wide), and only as far down as the line
// cuts them off.
const barlow = Barlow_Condensed({ subsets: ['latin'], weight: ['500', '600'], preload: false })
const nunito = Nunito({ subsets: ['latin'], preload: false })
const figtree = Figtree({ subsets: ['latin'], preload: false })

const INK = '#0F1A1A'
const FULL = 402
const [BEFORE, ON] = [562, 745]

const hours = (m: number) => [Math.floor(m / 60), String(Math.floor(m % 60)).padStart(2, '0')]
const through = (t: number) => Math.min(1, Math.max(0, (t - DAY.start) / (DAY.end - DAY.start)))
const until = (m: number) => (m < 60 ? `${m}m` : `${Math.floor(m / 60)}h ${m % 60}m`)
const left = (t: number) => Math.ceil(DAY.breakTo - t)
const worked = (t: number) => Math.min(t, DAY.end) - DAY.in

function Rings({ on = '#00776E' }: { on?: string }) {
  return (
    <svg width="40" height="24" viewBox="0 0 40 24" fill="none" stroke={on} strokeWidth="4.2" aria-hidden="true">
      <circle cx="26" cy="12" r="9" strokeOpacity=".55" />
      <circle cx="14" cy="12" r="9" />
    </svg>
  )
}
// today where the stores are, or the day the front page's phones are always on
export type Week = { today: string; dates: number[]; at: number } // `at` is which of the seven it is, from Monday
export const Today = createContext<Week>({ today: 'Thu 24 Dec', dates: [21, 22, 23, 24, 25, 26, 27], at: 3 })
function Head({ glass = '' }: { glass?: string }) {
  const { today } = use(Today)
  return (
    <div className="absolute inset-x-5 top-[62px] z-10 flex h-11 items-center justify-between text-[17px] font-semibold">
      <span className={`flex h-11 items-center gap-2.5 rounded-full pr-4 pl-3 ${glass || '-ml-2'}`}>
        <Rings />
        {today}
      </span>
      <span className={`grid size-11 place-items-center rounded-full ${glass || 'bg-white/45'}`}>
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          className="size-[22px]"
        >
          <circle cx="12" cy="8" r="3.500" />
          <path d="M5 20.500a7 7 0 0 1 14 0" />
        </svg>
      </span>
    </div>
  )
}

// The bottom halves: what you can press, the week, and the app's own nav.
const BREAK_OVER = 1010
const Maps = ({ bg = 'rgb(15 26 26/.07)' }: { bg?: string }) => (
  <span
    className="flex h-11 items-center gap-1.5 rounded-full pr-4 pl-3 text-[17px] font-medium"
    style={{ background: bg }}
  >
    <Icon name="pin" size={20} />
    Maps
  </span>
)
function Act({
  icon,
  soft,
  to,
  onGo,
  children,
}: {
  icon: 'face' | 'tea'
  soft?: string // its colour, if it isn't the main one
  to: number
  onGo?: (t: number) => void // only where the screen works; elsewhere it's a picture of a button
  children: React.ReactNode
}) {
  const Tag = onGo ? 'button' : 'span'
  return (
    <Tag
      {...(onGo && { type: 'button' as const, onClick: () => onGo(to) })}
      className={`flex h-14 flex-1 items-center justify-center gap-2.5 rounded-full text-[19px] font-semibold ${onGo ? 'cursor-pointer transition-[scale] duration-150 ease-soft active:scale-[0.97]' : ''}`}
      style={{ background: soft ?? INK, color: soft ? INK : '#fff' }}
    >
      <Icon name={icon} size={24} />
      {children}
    </Tag>
  )
}
function Acts({ t, state, soft, onGo }: { t: number; state: State; soft: string; onGo?: (t: number) => void }) {
  if (state === 'done') return null
  const early = state === 'on' && t < DAY.breakFrom
  return (
    <>
      <div className="flex gap-2.5">
        {early && (
          <Act icon="tea" soft={soft} to={858} onGo={onGo}>
            Take a break
          </Act>
        )}
        {state === 'break' ? (
          <Act icon="tea" to={BREAK_OVER} onGo={onGo}>
            End break
          </Act>
        ) : (
          <Act icon="face" to={state === 'before' ? ON : 1204} onGo={onGo}>
            {state === 'before' ? 'Clock in' : 'Clock out'}
          </Act>
        )}
      </div>
      <p className="mt-3 text-center text-[17px]">
        {state === 'before'
          ? 'Tap, then take a photo of your face'
          : state === 'break'
            ? 'Clock out instead'
            : early
              ? 'One 30-minute break this shift'
              : 'Break taken'}
      </p>
    </>
  )
}
// one day off behind and one ahead; the rest were worked, or will be
const kind = (i: number, at: number) =>
  i === at ? 'today' : i === 2 || i === 5 ? 'off' : i < at ? 'worked' : 'rostered'
function WeekRow({
  t,
  state,
  day,
}: {
  t: number
  state: State
  day: (kind: string, date: number, i: number) => React.ReactNode
}) {
  const { dates, at } = use(Today)
  const before = dates.filter((_, i) => kind(i, at) === 'worked').length * 598
  const [h, m] = hours(before + (state === 'before' ? 0 : worked(t)))
  return (
    <div>
      <p className="flex items-baseline gap-2 text-[17px]">
        <b className="font-semibold">This week</b>
        <span className="tabular-nums">
          {h}h {m}m of 50h
        </span>
      </p>
      <div className="mt-2.5 flex">
        {dates.map((date, i) => (
          <span key={date} className="flex flex-1 flex-col items-center gap-1 text-[17px] font-semibold">
            <span className="text-[13px] leading-4 font-medium text-[#5B6A6A]">{'MTWTFSS'[i]}</span>
            {day(kind(i, at), date, i)}
          </span>
        ))}
      </div>
    </div>
  )
}
const Nav = () => (
  <div className="absolute inset-x-5 bottom-[26px] flex h-16 rounded-full bg-white/90 p-1 text-[12px] font-medium shadow-[0_0_0_1px_rgb(15_26_26/.08),0_10px_30px_rgb(15_26_26/.1)]">
    {(['home', 'calendar', 'bell'] as const).map((name, i) => (
      <span
        key={name}
        className={`flex flex-1 flex-col items-center justify-center gap-0.5 rounded-full ${i ? '' : 'bg-[#0F1A1A]/7 text-[#00776E]'}`}
      >
        <Icon name={name} size={24} />
        {['Home', 'Schedule', 'Notifications'][i]}
      </span>
    ))}
  </div>
)

// Signal: the state is one colour you can tell from across an aisle, and the hours are blocks that go dark.
const FIELD: Record<State, string> = {
  before: '#FFD23F',
  on: '#00CCBC',
  break: '#F47824',
  done: '#9DE8D9',
  off: '#DCE4E4',
}
const SAYS: Record<State, string> = {
  before: 'Clock-in open',
  on: 'On shift',
  break: 'On break',
  done: 'Shift done',
  off: '',
}
export function Signal({ t, state }: { t: number; state: State }) {
  const [h, m] = hours(worked(t))
  const small = 'text-[0.5em] font-medium tracking-[-0.5px]'
  return (
    <div className="h-full transition-colors duration-300" style={{ background: FIELD[state] }}>
      <Head />
      <div className="absolute inset-x-6 top-[122px]">
        <span
          className="inline-flex h-[34px] items-center gap-2 rounded-full px-3.5 text-[16px] font-semibold text-white"
          style={{ background: INK }}
        >
          <span className="size-[9px] rounded-full" style={{ background: FIELD[state] }} />
          {SAYS[state]}
        </span>
        <p
          className={`${barlow.className} mt-6 -ml-1 text-[132px] leading-[0.84] font-semibold tracking-[-2px] whitespace-nowrap tabular-nums`}
        >
          {state === 'before' ? (
            <span className="text-[104px]">
              10<span className={small}> to </span>8
            </span>
          ) : state === 'break' ? (
            <>
              {left(t)}
              <span className={small}>m left</span>
            </>
          ) : (
            <>
              {h}
              <span className={small}>h </span>
              {m}
              <span className={small}>m</span>
            </>
          )}
        </p>
        <p className="mt-4 text-[18px]">
          {state === 'before'
            ? 'Today · 10 hours'
            : state === 'break'
              ? 'Back by 2:36 PM'
              : state === 'done'
                ? '10:02 AM to 8:00 PM'
                : 'Clocked in 10:02 AM'}
        </p>
        <div className="mt-6 flex gap-[5px]">
          {Array.from({ length: 10 }, (_, i) => (
            <span
              key={i}
              className="relative h-11 flex-1 overflow-hidden rounded-md"
              style={{ background: state === 'before' ? 'rgb(255 255 255/.55)' : 'rgb(15 26 26/.14)' }}
            >
              <span
                className="absolute inset-y-0 left-0"
                style={{ background: INK, width: `${Math.min(1, Math.max(0, through(t) * 10 - i)) * 100}%` }}
              />
              {i === 4 && t > DAY.breakFrom && (
                <span
                  className="absolute inset-y-0 bg-[#F47824] ring-1 ring-[#0F1A1A]/20"
                  style={{ left: '10%', width: `${Math.min(50, ((t - DAY.breakFrom) / 60) * 100)}%` }}
                />
              )}
            </span>
          ))}
        </div>
        <p className="mt-2 flex justify-between text-[16px] font-medium">
          <span>10 AM</span>
          <span>8 PM</span>
        </p>
        <div className="mt-6 flex items-center justify-between">
          <p className="text-[18px]">
            <span className="block text-[26px] leading-[30px] font-semibold tracking-[-0.4px]">Carrefour</span>
            Mall of the Emirates
          </p>
          <Maps bg="rgb(255 255 255/.5)" />
        </div>
      </div>
      <div className="absolute inset-x-0 top-[526px] h-[348px] rounded-t-[30px] bg-white px-5 pt-[22px]">
        <Acts t={t} state={state} soft="#FFE3CF" />
        <div className="mt-5">
          <WeekRow
            t={t}
            state={state}
            day={(is, date) => (
              <span
                className="grid size-10 place-items-center rounded-full"
                style={
                  {
                    today: { background: INK, color: '#fff' },
                    worked: { background: '#00CCBC' },
                    rostered: { boxShadow: 'inset 0 0 0 2.5px #00CCBC' },
                    off: { color: '#5B6A6A', fontWeight: 400 },
                  }[is]
                }
              >
                {date}
              </span>
            )}
          />
        </div>
      </div>
      <Nav />
    </div>
  )
}

// Sun path: the shift is the sun's way across the day, over a sky that's the colour of that hour.
const SKY: [number, string, string][] = [
  [870, '#A9DAF2', '#E2F3FB'],
  [1000, '#FFCF6E', '#FFF0D2'],
  [1080, '#F2937A', '#FAD3C6'],
  [1200, '#BCCBE0', '#E4EBF4'],
]
const sky = (t: number, end: 1 | 2) => {
  const i = SKY.findIndex(([at]) => at > t)
  if (i === 0) return SKY[0][end]
  if (i < 0) return SKY[SKY.length - 1][end]
  const [a, b] = [SKY[i - 1], SKY[i]]
  return `color-mix(in oklab, ${b[end]} ${(((t - a[0]) / (b[0] - a[0])) * 100).toFixed(1)}%, ${a[end]})`
}
const on = (p: number) => {
  const a = Math.PI * (1 - p)
  return [201 + 177 * Math.cos(a), 404 - 234 * Math.sin(a)]
}
const SUNSET = through(17 * 60 + 35) // when it really sets there, in december
const arc = (a: number, b: number) =>
  Array.from(
    { length: 49 },
    (_, i) =>
      `${i ? 'L' : 'M'}${on(a + ((b - a) * i) / 48)
        .map((v) => v.toFixed(1))
        .join(' ')}`,
  ).join('')
export function Sun({ t, state }: { t: number; state: State }) {
  const p = through(t)
  const [x, y] = on(p)
  const wait = Math.max(0, DAY.start - t)
  const [h, m] = hours(state === 'before' ? wait : worked(t))
  const small = 'text-[44px] font-bold tracking-[-1px]'
  const line = { fill: 'none', strokeWidth: 10, strokeLinecap: 'round' } as const
  const [a, b] = [through(DAY.breakFrom), through(Math.min(t, DAY.breakTo))]
  return (
    <div
      className={`${nunito.className} h-full`}
      style={{ background: `linear-gradient(${sky(t, 1)}, ${sky(t, 2)} 456px)` }}
    >
      <Head />
      <svg viewBox="0 0 402 874" aria-hidden="true" className="absolute top-0 left-0 h-[874px] w-[402px]">
        <path d={arc(0, 1)} {...line} stroke="rgb(15 26 26/.16)" strokeDasharray="0 16" />
        <path d="M14 404H388" stroke="rgb(15 26 26/.22)" strokeWidth="1.500" />
        {state !== 'before' && <path d={arc(0, p)} {...line} stroke="#00A396" />}
        <circle cx={on(SUNSET)[0]} cy={on(SUNSET)[1]} r="5" fill="#0F1A1A" />
        <text
          x={on(SUNSET)[0] + 6}
          y={on(SUNSET)[1] - 16}
          textAnchor="middle"
          fill="#0F1A1A"
          fontSize="14"
          fontWeight="700"
        >
          Sunset 5:35
        </text>
        {b > a && <path d={arc(a, b)} {...line} stroke="#F47824" />}
        {state === 'done' ? (
          <path d="M352 128a20 20 0 1 0 18 28a16 16 0 1 1-18-28z" fill="#fff" />
        ) : (
          <circle
            cx={x}
            cy={y}
            r="16"
            fill={state === 'break' ? '#fff' : '#F47824'}
            stroke={state === 'break' ? '#F47824' : '#fff'}
            strokeWidth="4.500"
          />
        )}
      </svg>
      <div className="absolute inset-x-0 top-[236px] text-center">
        <span className="inline-flex h-8 items-center gap-[7px] rounded-full bg-white/60 px-3.5 text-[16px] font-bold">
          <span
            className="size-[9px] rounded-full"
            style={{ background: state === 'on' || state === 'done' ? '#00A396' : '#F47824' }}
          />
          {SAYS[state]}
        </span>
        <p className="mt-2 text-[84px] leading-none font-extrabold tracking-[-2.5px] whitespace-nowrap tabular-nums">
          {(state === 'before' && wait < 60) || state === 'break' ? (
            <>
              {state === 'break' ? left(t) : wait}
              <span className={small}>m{state === 'break' && ' left'}</span>
            </>
          ) : (
            <>
              {h}
              <span className={small}>h </span>
              {m}
              <span className={small}>m</span>
            </>
          )}
        </p>
        <p className="mt-0.5 text-[18px] font-semibold">
          {state === 'before'
            ? 'until your shift'
            : state === 'break'
              ? 'Back by 2:36 PM'
              : state === 'done'
                ? '10:02 AM to 8:00 PM'
                : 'Clocked in 10:02 AM'}
        </p>
      </div>
      <p className="absolute inset-x-[22px] top-[410px] flex justify-between text-[17px] font-bold">
        <span>10 AM</span>
        <span>8 PM</span>
      </p>
      <div className="absolute inset-x-0 top-[456px] h-[418px] rounded-t-[34px] bg-white px-[22px] pt-[22px]">
        <div className="mb-4 flex items-center justify-between">
          <p className="text-[18px] font-semibold text-[#384646]">
            <span className="block text-[26px] leading-[30px] font-extrabold tracking-[-0.5px] text-[#0F1A1A]">
              Carrefour
            </span>
            Mall of the Emirates
          </p>
          <Maps />
        </div>
        <Acts t={t} state={state} soft="#EEF1F0" />
        <div className="mt-5">
          <WeekRow
            t={t}
            state={state}
            day={(is, date) => (
              <>
                {/* each day a small sun path of its own */}
                <svg viewBox="0 0 40 22" fill="none" strokeWidth="4" strokeLinecap="round" className="h-[22px] w-10">
                  <path
                    d="M6 20a14 16 0 0 1 28 0"
                    stroke={is === 'worked' ? '#00A396' : is === 'off' ? '#E1E7E7' : '#A9E3DD'}
                  />
                  {is === 'today' && (
                    <path
                      d="M6 20a14 16 0 0 1 28 0"
                      stroke={INK}
                      pathLength={1}
                      strokeDasharray={`${Math.max(0.01, p)} 2`}
                    />
                  )}
                </svg>
                <span
                  className={
                    is === 'today'
                      ? 'rounded-[10px] bg-[#0F1A1A] px-1.5 text-white'
                      : is === 'off'
                        ? 'font-normal text-[#5B6A6A]'
                        : ''
                  }
                >
                  {date}
                </span>
              </>
            )}
          />
        </div>
      </div>
      <Nav />
    </div>
  )
}

// Map: the store, with a ring round it that's as far as you can be to clock in. On shift the same ring fills up.
const BLOCKS = [
  ...[-120, 0, 120].flatMap((x) => [-140, -40].map((y) => [x, y, 100, 70])),
  ...[340, 460].flatMap((x) => [-140, -40, 60, 170].map((y) => [x, y, 100, 80])),
  ...[-120, 0, 120, 240, 360].flatMap((x) => [430, 530].map((y) => [x, y, 100, 70])),
  ...[170, 280].map((y) => [-140, y, 110, 80]),
]
const ROADS = 'M-260 50H660M-260 160H660M30-200V720M320-200V720M-40-200V720'
const AROUND = 2 * Math.PI * 112
export function StoreMap({ t, state, onGo }: { t: number; state: State; onGo?: (t: number) => void }) {
  const [h, m] = hours(worked(t))
  const brk = state === 'break'
  const working = state === 'on'
  const ring = brk ? '#F47824' : '#00CCBC'
  const amount = brk ? (DAY.breakTo - t) / 30 : working ? through(t) : 0
  const tag =
    'absolute left-[196px] h-[30px] -translate-x-1/2 rounded-full px-3 text-[15px] leading-[30px] font-semibold whitespace-nowrap'
  const glass = 'bg-white/90 shadow-[0_2px_10px_rgb(15_26_26/.12)]'
  return (
    <div className="h-full bg-[#F1F3F3]">
      <svg viewBox="0 0 402 560" aria-hidden="true" className="absolute top-0 left-0 h-[560px] w-[402px]">
        <g transform={`rotate(${state === 'done' ? -22 : -34} 201 290)`}>
          <path d="M-160 40H-10V160H-160zM420 380H580V490H420z" fill="#E4F1EA" />
          {BLOCKS.map(([x, y, w, height]) => (
            <rect key={`${x} ${y}`} x={x} y={y} width={w} height={height} rx="6" fill="#E6EBEA" />
          ))}
          <rect x="110" y="190" width="190" height="140" rx="14" fill={ring} fillOpacity=".3" />
          <rect x="132" y="206" width="70" height="108" rx="8" fill="#D3DBDA" />
          <path d={ROADS} stroke="#E3E8E8" strokeWidth="13" />
          <path d={ROADS} stroke="#fff" strokeWidth="9" />
          <path d="M-260 372H660" stroke="#D6DEDD" strokeWidth="34" />
          <path d="M-260 372H660" stroke="#fff" strokeWidth="30" />
          <path d="M-260 372H660" stroke="#E9EEED" strokeWidth="2" strokeDasharray="14 14" />
        </g>
        <circle
          cx="196"
          cy="262"
          r="112"
          fill={ring}
          fillOpacity={working ? 0.16 : 0.1}
          stroke={ring}
          strokeOpacity={amount ? 0.35 : 1}
          strokeWidth="3"
          strokeDasharray={amount ? undefined : '6 7'}
        />
        {amount > 0 && (
          <circle
            cx="196"
            cy="262"
            r="112"
            fill="none"
            stroke={brk ? '#F47824' : '#00A396'}
            strokeWidth="9"
            strokeLinecap="round"
            strokeDasharray={`${AROUND * amount} ${AROUND}`}
            transform="rotate(-90 196 262)"
          />
        )}
        {state === 'before' && <circle cx="126" cy="210" r="8" fill="#00776E" stroke="#fff" strokeWidth="3" />}
        <circle
          cx="196"
          cy="262"
          r="27"
          fill={brk ? '#F47824' : working ? '#00CCBC' : INK}
          stroke="#fff"
          strokeWidth="4"
        />
        <g
          transform="translate(183 254) scale(.65)"
          fill="none"
          stroke={working || brk ? INK : '#fff'}
          strokeWidth="4.200"
        >
          <circle cx="26" cy="12" r="9" strokeOpacity=".55" />
          <circle cx="14" cy="12" r="9" />
        </g>
      </svg>
      <Head glass={glass} />
      <span className={`${tag} ${glass} top-[298px]`}>
        {state === 'done' ? 'Waitrose · tomorrow' : 'Carrefour'}
        {working && ' · on shift'}
        {brk && ' · on break'}
      </span>
      <div
        className={`absolute inset-x-0 bottom-0 ${state === 'done' ? 'top-[396px]' : 'top-[430px]'} rounded-t-[32px] bg-white px-[22px] pt-3 shadow-[0_-10px_30px_rgb(15_26_26/.1)]`}
      >
        <span className="mx-auto mb-3.5 block h-[5px] w-10 rounded-full bg-[#D3DBDB]" />
        <p className="flex justify-between text-[17px] font-semibold">
          {state === 'before' ? 'Today’s shift' : SAYS[state]}
          <span className="text-[#00776E]">
            {state === 'before'
              ? t < DAY.start
                ? `Starts in ${until(DAY.start - t)}`
                : 'Starts now'
              : state === 'done'
                ? ''
                : 'Ends 8 PM'}
          </span>
        </p>
        <p className="mt-1.5 text-[42px] leading-[46px] font-semibold tracking-[-1.3px] whitespace-nowrap tabular-nums">
          {state === 'before' ? '10 AM to 8 PM' : brk ? `${left(t)}m left` : `${h}h ${m}m`}
        </p>
        <p className="mt-1 text-[18px] text-[#384646]">
          {state === 'before'
            ? 'Carrefour · Mall of the Emirates'
            : brk
              ? 'Back by 2:36 PM'
              : state === 'done'
                ? '10:02 AM to 8:00 PM'
                : 'Clocked in 10:02 AM at Carrefour'}
        </p>
        {state !== 'done' && (
          <div className="mt-[18px]">
            <Acts t={t} state={state} soft="#FCE8DC" onGo={onGo} />
          </div>
        )}
        <div className="mt-5 flex items-center justify-between border-t border-[#0F1A1A]/8 pt-4 text-[17px]">
          <p>
            Tomorrow · <b className="font-semibold">Waitrose</b>, Dubai Mall{state === 'done' ? '' : ' · 1 PM'}
          </p>
          {state === 'done' && <Maps />}
        </div>
        {state === 'done' && (
          <div className="mt-4 border-t border-[#0F1A1A]/8 pt-4">
            <WeekRow
              t={t}
              state={state}
              day={(is, date) => (
                <>
                  <span
                    className="h-7 w-10 rounded-lg"
                    style={
                      {
                        today: { background: '#00CCBC' },
                        worked: { background: '#00CCBC' },
                        rostered: { boxShadow: 'inset 0 0 0 2px #00CCBC' },
                        off: {},
                      }[is]
                    }
                  />
                  <span className={is === 'today' ? 'rounded-lg bg-[#0F1A1A] px-1.5 text-white' : ''}>{date}</span>
                </>
              )}
            />
          </div>
        )}
      </div>
      <Nav />
    </div>
  )
}

// A phone from its top edge down to the line it stands behind, which is a button.
function Phone({
  width,
  height,
  name,
  time,
  picked,
  onPick,
  children,
}: {
  width: number
  height: number
  name: string
  time: string
  picked: boolean
  onPick: () => void
  children: React.ReactNode
}) {
  const k = (width - 10) / FULL // inside its border
  return (
    <figure className="group relative shrink-0 snap-center">
      <button
        type="button"
        aria-label={name}
        aria-pressed={picked}
        onClick={onPick}
        className="absolute inset-0 z-10 cursor-pointer"
      />
      <div
        className={`relative overflow-hidden border-x-[5px] border-t-[5px] border-black bg-white transition-[filter,opacity] duration-300 ease-soft [[data-theme=night]_&]:outline [[data-theme=night]_&]:outline-white/20 ${
          picked ? '' : 'opacity-35 grayscale group-hover:opacity-70'
        }`}
        style={{ width, height, borderRadius: `${width * 0.15}px ${width * 0.15}px 0 0` }}
      >
        <div
          aria-hidden="true"
          className={`${figtree.className} absolute top-0 left-0 origin-top-left tracking-[-0.1px] text-[#0F1A1A]`}
          style={{ width: FULL, height: 874, transform: `scale(${k})` }} // whole, though only its top shows
        >
          {children}
          <span className="absolute top-[18px] left-10 text-[17px] font-semibold tabular-nums">{time}</span>
          <span className="absolute top-3 left-1/2 h-[34px] w-[118px] -translate-x-1/2 rounded-full bg-black" />
        </div>
      </div>
    </figure>
  )
}

// The first time they're seen, and whenever one is picked, they clock in and the first hours go by.
export default function Directions() {
  const [t, setT] = useState(BEFORE)
  const [picked, setPicked] = useState('map')
  const row = useRef<HTMLDivElement>(null)
  const stop = useRef(() => {})
  const state = stateAt(t)

  const play = () => {
    stop.current()
    stop.current = glide(BEFORE, ON, setT)
  }
  useEffect(() => {
    // where they don't all fit, the map is the one you see first
    const strip = row.current!
    strip.scrollLeft = (strip.scrollWidth - strip.clientWidth) / 2
    const seen = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        seen.disconnect()
        stop.current = glide(BEFORE, ON, setT)
      },
      { threshold: 0.6 },
    )
    seen.observe(strip)
    return () => {
      seen.disconnect()
      stop.current()
    }
  }, [])

  const phone = (name: string, width: number, height: number, screen: React.ReactNode) => (
    <Phone
      width={width}
      height={height}
      name={name}
      time={clock(t).slice(0, -3)}
      picked={picked === name}
      onPick={() => {
        setPicked(name)
        play()
      }}
    >
      {screen}
    </Phone>
  )

  return (
    <div>
      <div
        ref={row}
        className="flex snap-x items-end gap-4 overflow-x-auto overflow-y-hidden [scrollbar-width:none] sm:justify-between sm:gap-0 [&::-webkit-scrollbar]:hidden"
      >
        {phone('signal', 212, 276, <Signal t={t} state={state} />)}
        {phone('map', 248, 344, <StoreMap t={t} state={state} />)}
        {phone('sun path', 212, 276, <Sun t={t} state={state} />)}
      </div>
    </div>
  )
}
