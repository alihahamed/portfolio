'use client'

import { useState } from 'react'
import { StoreMap } from '@/components/opspro/Directions'
import Frame from '@/components/opspro/Frame'
import { stateAt, type State } from '@/components/opspro/parts'
import Pen, { type Note } from '@/components/site/Pen'
import Pick from '@/components/site/Pick'

// The direction that won, working: its own buttons take you through a shift, and so do the names beside it.
const MOMENTS = ['before', 'on shift', 'break', 'done'] as const
type Moment = (typeof MOMENTS)[number]
const AT: Record<Moment, number> = { before: 562, 'on shift': 745, break: 858, done: 1204 }
const IS: Record<State, Moment> = { before: 'before', on: 'on shift', break: 'break', done: 'done', off: 'done' }
const WHY: Record<Moment, string> = {
  before: 'the dot is you. inside the circle, the button works. outside it, you’re just a person standing near a shop.',
  'on shift':
    'the same circle fills up as you work, so one look tells you how much is left. it’s always more than you think.',
  break: 'it goes orange and runs backwards. thirty minutes goes fast.',
  done: 'and the map has already moved on to tomorrow’s store. no rest.',
}
const NOTES: Note[] = [
  {
    says: 'go on, this button works',
    at: [-212, 440, 148],
    draw: 'M-52 456C-34 448 -14 450 10 462M10 462L3 453M10 462L-1 464',
  },
]

export default function Playground({ children }: { children: React.ReactNode }) {
  const [t, setT] = useState(AT.before)
  const state = stateAt(t)
  const moment = IS[state]
  return (
    <div className="flex flex-col gap-10 sm:flex-row sm:gap-12">
      <div className="max-sm:mx-auto">
        <Pen notes={NOTES} size={[300, 640]} away={moment === 'done'}>
          <Frame
            width={300}
            t={t}
            label="the map home screen, and it works"
            className="max-[374px]:[zoom:0.92] max-[350px]:[zoom:0.8]"
          >
            <StoreMap t={t} state={state} onGo={setT} />
          </Frame>
        </Pen>
      </div>
      <div className="min-w-0 flex-1 sm:pt-6">
        {children}
        <div className="mt-8">
          <Pick label="Moments in a shift" names={MOMENTS} on={moment} onPick={(name) => setT(AT[name])} />
        </div>
        {/* as tall as the longest one, so nothing below it moves */}
        <p aria-live="polite" className="mt-4 min-h-15 text-small text-pretty text-muted">
          {WHY[moment]}
        </p>
      </div>
    </div>
  )
}
