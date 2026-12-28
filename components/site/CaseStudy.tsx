'use client'

import { Link } from 'next-transition-router'
import { useState } from 'react'
import Sketches from '@/components/opspro/Sketch'
import Pyramid from '@/components/ourhive/Pyramid'
import { MARKS } from '@/components/site/marks'
import Section from '@/components/site/Section'
import Tabs from '@/components/site/Tabs'
import Dotted from '@/components/stafford/Dotted'

// The work that's been taken apart, one piece at a time: their names in a row, with the dock's dot under the one you're
// on, a few words on it, and the one thing from it that's worth touching, standing on the line at the end of the section,
// so the section has no space under it. They're all as tall as each other, so another study is another name in the row and
// the page gets no longer. The whole story is a click away on a page of its own.
const STUDIES = [
  {
    name: 'ourhive',
    what: 'a carpool app that turned into an app for schools, clubs and neighbours.',
    show: <Pyramid />,
  },
  {
    name: 'opspro',
    what: 'a clock-in app for people on shift. i designed its home screen three ways, and the map won.',
    show: <Sketches />,
  },
  {
    name: 'stafford',
    what: (
      <>
        a sales dashboard that was plain black and white, until the client asked for liquid glass.{' '}
        <span className="pointer-coarse:hidden">hover to look through it.</span>
        <span className="hidden pointer-coarse:inline">tap to move it.</span>
      </>
    ),
    show: <Dotted />,
  },
]
const NAMES = STUDIES.map((study) => study.name)
const NODE = 'absolute size-[5px] bg-fg' // centred on the box's corners, as on the dock

export default function CaseStudy() {
  const [on, setOn] = useState('ourhive')
  return (
    <Section id="case" label="Case studies" end="">
      <div className="flex items-center justify-between gap-4">
        <Tabs label="Case study" names={NAMES} on={on} onPick={setOn} marks={MARKS} />
        <Link
          href={`/${on}`}
          className="relative flex h-9 items-center border border-line px-3 text-label whitespace-nowrap text-fg/70 transition-[color,background-color,scale] duration-150 ease-soft hover:bg-fg/5 hover:text-fg active:scale-[0.97]"
        >
          <span aria-hidden="true" className={`${NODE} -top-[3px] -left-[3px]`} />
          <span aria-hidden="true" className={`${NODE} -top-[3px] -right-[3px]`} />
          <span aria-hidden="true" className={`${NODE} -bottom-[3px] -left-[3px]`} />
          <span aria-hidden="true" className={`${NODE} -right-[3px] -bottom-[3px]`} />
          <span>
            read<span className="max-sm:sr-only"> the case study</span>
          </span>
        </Link>
      </div>
      {STUDIES.map(({ name, what, show }) => (
        <div key={name} hidden={name !== on}>
          <p className="mt-3 text-small text-pretty text-muted max-sm:min-h-10">{what}</p>
          <div className="mt-6">{show}</div>
        </div>
      ))}
    </Section>
  )
}
