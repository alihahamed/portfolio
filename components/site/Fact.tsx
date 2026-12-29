'use client'

import { useRef } from 'react'
import { useEntrance } from '@/components/site/entrance'

// One fact in a list of them (a `ul`): what it is on the left, in a column the same width in every row, and the fact on
// the right, with a hairline between one row and the next.
//
// A row makes its entrance when it's scrolled to: a square like the frame's corner nodes runs along the hairline, drawing
// it as it goes, and the row is uncovered under it. Any that are on the screen when the page opens take their turn in its
// opening, one after another (`--n`, set by the list).
const OPENING = 2600 // ms from the start, when the list has come up with the rest of the page (`.rise`)
const RUN = 'cubic-bezier(0.6,0,0.2,1)'

export function Fact({ label, children }: { label: string; children: React.ReactNode }) {
  const row = useRef<HTMLLIElement>(null)
  const phase = useEntrance(row, 1700, { much: 0.8, opening: OPENING })
  const run = { animationDelay: 'calc(var(--n, 0) * 130ms)', animationDuration: '900ms', animationTimingFunction: RUN }
  return (
    <li ref={row} className={`group/fact relative text-small ${phase === 'wait' ? 'opacity-0' : ''}`}>
      <span aria-hidden="true" className="group-first/fact:hidden">
        <span
          className={`absolute inset-x-0 top-0 h-px origin-left bg-line ${phase === 'go' ? '[animation:across_backwards]' : ''}`}
          style={phase === 'go' ? run : undefined}
        />
        {phase === 'go' && (
          <span className="absolute inset-x-0 -top-0.5 h-[5px] [animation:cursor_both]" style={run}>
            <span
              className="absolute left-0 size-[5px] bg-fg [animation:appear_200ms_reverse_forwards]"
              style={{ animationDelay: 'calc(var(--n, 0) * 130ms + 800ms)' }}
            />
          </span>
        )}
      </span>
      <div
        className={`grid grid-cols-[5.5rem_1fr] gap-x-4 py-3 group-first/fact:sm:pt-0 ${phase === 'go' ? 'uncover' : ''}`}
        style={phase === 'go' ? run : undefined}
      >
        <span className="text-label leading-5 text-muted lowercase">{label}</span>
        <div className="min-w-0 text-balance">{children}</div>
      </div>
    </li>
  )
}
