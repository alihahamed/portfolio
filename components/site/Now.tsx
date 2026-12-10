import Image from 'next/image'
import Section, { Cell } from '@/components/site/Section'
import NowPlaying from '@/components/site/NowPlaying'
import TV from '@/components/site/TV'

// Who Ali is in a few sentences, then what he's up to at the moment as a compact bento of plain text, with one picture
// in dots: the television, which stands on the line at the end of the section, so the section has no space under it.
// The paragraph keeps to the left two thirds of the frame; the vine hangs into the space on the right.

// The bento: two rows of two compartments, each row split two thirds to one third so the divider between them is in the
// same place in both. They have a 24px gutter either side of that divider.
// Its dividers don't close into boxes: each is solid where it meets another and fades away before its far end. One runs
// across between the rows, one up from it and one down from it. On a phone, where the compartments stack, each just
// has a fading line above it.
const ABOVE =
  'before:absolute before:inset-x-0 before:top-0 before:h-px before:bg-linear-to-r before:from-line before:from-40% before:to-transparent'
const ABOVE_STACKED =
  'max-sm:before:absolute max-sm:before:inset-x-0 max-sm:before:top-0 max-sm:before:h-px max-sm:before:bg-linear-to-r max-sm:before:from-line max-sm:before:from-40% max-sm:before:to-transparent'
const BESIDE =
  'sm:after:absolute sm:after:inset-y-0 sm:after:right-0 sm:after:w-px sm:after:from-line sm:after:from-25% sm:after:to-transparent'

export default function Now() {
  return (
    <Section id="now" label="About & now" end="">
      {/* up 6px, the space above the letters in its first line, so it looks as close to the label as the lines and boxes
          that start the other sections */}
      <p
        className="rise -mt-1.5 max-w-lg text-body [--i:7]"
        data-why="512px wide, which keeps a line to about 70 characters. any wider and it gets hard to find the start of the next line."
      >
        i&apos;m in my fourth year of cs and i wanna be a design engineer, mostly because i love designing. ai made it so
        easy that everyone&apos;s a designer now, but i hardly see good design. i&apos;m defo no expert, it&apos;s just
        what i see. either way, i care about this stuff too much to add to the slop.
      </p>
      {/* the note in the intro's margin, where the screen has no margin */}
      <p className="rise mt-3 font-hand text-note text-muted [--i:8] xl:hidden">
        yes, i know. another “design engineer” with an a4 layout.
      </p>
      <ul className="rise mt-6 grid sm:grid-cols-6 [--i:9]">
        <Cell label="Learning" className={`sm:col-span-4 sm:pr-6 ${ABOVE_STACKED} ${BESIDE} sm:after:bg-linear-to-t`}>
          self-taught in design, which so far means pinterest, x and{' '}
          <a
            href="https://emilkowal.ski"
            target="_blank"
            rel="noreferrer"
            className="underline decoration-line underline-offset-4 hover:decoration-fg"
          >
            emil kowalski
          </a>
          .
        </Cell>
        {/* This one is a single line with no dot picture: the studio's own boxed wordmark is the picture. It's drawn in
            near-black, so it's turned light at night. */}
        <li className={`relative flex items-center gap-3 py-4 text-small sm:col-span-2 sm:pl-6 ${ABOVE_STACKED}`}>
          interning at
          <a
            href="https://wokeworks.ai"
            target="_blank"
            rel="noreferrer"
            aria-label="wokeworks"
            className="shrink-0 opacity-80 transition-[opacity,scale] duration-150 ease-soft hover:opacity-100 active:scale-[0.97]"
          >
            <Image
              src="/wokeworks.svg"
              alt=""
              width={82}
              height={24}
              unoptimized
              className="h-6 w-auto [[data-theme=night]_&]:invert"
            />
          </a>
        </li>
        <NowPlaying className={`sm:col-span-6 ${ABOVE}`} />
        <li
          role="presentation"
          className="col-span-full hidden h-px bg-linear-to-r from-line from-55% to-transparent sm:block"
        />
        {/* On a phone, last, so that it's still what stands on the line. Its caption is above it there, and 12px clear. */}
        <li className={`relative max-sm:order-last sm:col-span-4 sm:pr-6 ${ABOVE_STACKED} ${BESIDE} sm:after:bg-linear-to-b`}>
          <TV className="max-sm:flex-col-reverse max-sm:gap-y-3 max-sm:[&>button]:self-start sm:[&>button]:mt-3" />
        </li>
        <Cell label="Open to" className={`sm:col-span-2 sm:items-start sm:pl-6 ${ABOVE_STACKED}`}>
          freelance projects <span className="text-muted">and</span> full-time design engineer roles
        </Cell>
      </ul>
    </Section>
  )
}
