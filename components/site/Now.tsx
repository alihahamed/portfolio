import { Fact } from '@/components/site/Fact'
import Section from '@/components/site/Section'
import { MARKS } from '@/components/site/marks'
import Nook from '@/components/site/Nook'
import NowPlaying from '@/components/site/NowPlaying'

// Who Ali is in a few sentences, then what he's up to at the moment: a few facts in rows, beside the one picture, a
// corner to read in. That stands on the line at the end of the section, so the section has no space under it. The paragraph
// keeps to the left two thirds of the frame; the vine hangs into the space on the right.
export default function Now() {
  return (
    <Section id="now" label="About & now" end="">
      {/* up 6px, the space above the letters in its first line, so it looks as close to the label as the lines and boxes
          that start the other sections */}
      <p
        className="rise -mt-1.5 max-w-lg text-body [--i:7]"
        data-why="512px wide, which keeps a line to about 70 characters. any wider and it gets hard to find the start of the next line."
      >
        i&apos;m in my fourth year of cs and i wanna be a design engineer, mostly because i love designing. ai made it
        so easy that everyone&apos;s a designer now, but i hardly see good design. i&apos;m defo no expert, it&apos;s
        just what i see. either way, i care about this stuff too much to add to the slop.
      </p>
      {/* the note in the intro's margin, where the screen has no margin */}
      <p className="rise mt-3 font-hand text-note text-muted [--i:8] xl:hidden">
        yes, i know. another “design engineer” with an a4 layout.
      </p>
      <div className="rise mt-12 [--i:9]">
        <Nook>
          <Fact label="Learning">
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
          </Fact>
          <Fact label="Open to">
            freelance projects <span className="text-muted">and</span> full-time design engineer roles
          </Fact>
          <Fact label="Building">
            {MARKS.curtain}
            <a
              href="https://curtain.hiali.dev"
              target="_blank"
              rel="noreferrer"
              className="underline decoration-line underline-offset-4 hover:decoration-fg"
            >
              curtain
            </a>
            , page transitions for next.js
          </Fact>
          <NowPlaying />
        </Nook>
      </div>
    </Section>
  )
}
