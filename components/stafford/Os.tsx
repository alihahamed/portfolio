'use client'

import { useState } from 'react'
import Pen, { type Note } from '@/components/site/Pen'
import Loupe from '@/components/stafford/Loupe'
import Shot from '@/components/stafford/Shot'

// The new Stafford dashboard as pictures you can get around: the bar along its top works, and the assistant opens over
// whatever screen you're on, as they do in the app. The buttons lie over the ones in the pictures, so their places are
// the app's own, measured on its 1440 by 900 screen.
const SCREENS = ['home', 'actions', 'leads', 'outreach'] as const
type Screen = (typeof SCREENS)[number]
const NAMES: Record<Screen, string> = {
  home: 'dashboard',
  actions: 'actions',
  leads: 'leads',
  outreach: 'outreach',
}
// where each starts and how wide it is; the bar is further left where the assistant's own bar is beside it
const WIDTHS = [130, 106, 96, 142]
const STARTS = [483, 613, 719, 815]
const place = (x: number, y: number, w: number, h: number) => ({
  left: `${(x / 1440) * 100}%`,
  top: `${(y / 900) * 100}%`,
  width: `${(w / 1440) * 100}%`,
  height: `${(h / 900) * 100}%`,
})
const SPOT = 'absolute cursor-pointer rounded-full focus-visible:outline-2 focus-visible:outline-white'

const NOTES: Note[] = [
  {
    says: '24 overdue, no scrolling required',
    at: [-374, 326, 284],
    draw: 'M-78 344C20 356 140 334 238 272M238 272L220 273M238 272L232 289',
  },
  {
    says: 'used to be the sidebar',
    at: [1530, 60, 260],
    draw: 'M1518 80C1380 112 1120 104 976 66M976 66L986 82M976 66L995 65',
  },
  {
    says: 'can’t be bothered to look? just ask',
    at: [1530, 690, 260],
    draw: 'M1518 710C1370 720 1240 830 1038 864M1038 864L1051 851M1038 864L1056 872',
  },
]

export default function Os() {
  const [screen, setScreen] = useState<Screen>('home')
  const [asking, setAsking] = useState(false)
  const go = (to: Screen) => {
    setScreen(to)
    setAsking(false)
  }
  const shift = screen === 'home' ? 0 : 253
  const panel = (size = '') => (
    // eslint-disable-next-line @next/next/no-img-element -- already the right size
    <img
      src={`/work/stafford/assistant${size}.webp`}
      alt={size ? '' : 'the assistant, answering who to call first today and drafting a reply'}
      width={560}
      height={876}
      className="size-full rounded-[2.5%/1.6%]"
    />
  )
  const big = (
    <>
      <Shot name={`new-${screen}`} big />
      {asking && (
        <>
          <span className="absolute inset-0 bg-black/50" />
          <div className="absolute" style={place(868, 12, 560, 876)}>
            {panel('-3x')}
          </div>
        </>
      )}
    </>
  )
  return (
    <div>
      <Pen notes={NOTES} on="dark" away={screen !== 'home' || asking}>
        <Loupe id="loupe-os" big={big}>
          <div className="relative aspect-16/10 overflow-hidden bg-black">
            {SCREENS.map((name) => (
              <div
                key={name}
                className={`absolute inset-0 transition-opacity duration-200 ease-soft ${name === screen ? '' : 'opacity-0'}`}
              >
                <Shot name={`new-${name}`} alt={name === screen ? `the ${NAMES[name]} screen` : ''} />
              </div>
            ))}
            {SCREENS.map((name, i) => (
              <button
                key={name}
                type="button"
                aria-label={NAMES[name]}
                aria-pressed={name === screen}
                onClick={() => go(name)}
                className={SPOT}
                style={place(STARTS[i] - shift, 32, WIDTHS[i], 40)}
              />
            ))}
            {/* what opens the assistant: its bar at the foot of the dashboard, and beside the nav everywhere else */}
            <button
              type="button"
              aria-label="Ask the assistant"
              onClick={() => setAsking(true)}
              className={SPOT}
              style={screen === 'home' ? place(421, 838, 600, 58) : place(748, 30, 458, 44)}
            />
            <button
              type="button"
              tabIndex={-1}
              aria-hidden="true"
              onClick={() => setAsking(false)}
              className={`absolute inset-0 bg-black/50 transition-opacity duration-200 ${asking ? '' : 'pointer-events-none opacity-0'}`}
            />
            <div
              inert={!asking}
              className={`absolute transition-[opacity,translate] duration-300 ease-soft ${asking ? '' : 'translate-x-[4%] opacity-0'}`}
              style={place(868, 12, 560, 876)}
            >
              {panel()}
              <button
                type="button"
                aria-label="Close the assistant"
                onClick={() => setAsking(false)}
                className="absolute top-[1%] right-[2%] size-[9%] cursor-pointer"
              />
            </div>
          </div>
        </Loupe>
      </Pen>
      {/* on a phone the picture's own buttons are too small to press */}
      <div className="flex flex-wrap gap-2 px-4 pb-6 sm:hidden">
        {[...SCREENS, 'assistant' as const].map((name) => {
          const on = name === 'assistant' ? asking : name === screen && !asking
          return (
            <button
              key={name}
              type="button"
              aria-pressed={on}
              onClick={() => (name === 'assistant' ? setAsking(!asking) : go(name))}
              className="min-h-9 cursor-pointer px-2.5 pointer-coarse:min-h-11 text-label text-muted ring-1 ring-line aria-pressed:bg-fg aria-pressed:text-bg"
            >
              {name === 'assistant' ? name : NAMES[name]}
            </button>
          )
        })}
      </div>
    </div>
  )
}
