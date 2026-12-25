import type { Metadata } from 'next'
import Image from 'next/image'
import Drawn from '@/components/opspro/Drawn'
import Playground from '@/components/opspro/Playground'
import Shell, { H, W } from '@/components/opspro/Shell'
import Pen, { type Note } from '@/components/site/Pen'
import Section from '@/components/site/Section'
import Study, { TEXT } from '@/components/site/Study'

// The home screen of the OpsPro app: the old one, the three Ali drew, and the one that won.
export const metadata: Metadata = {
  title: 'OpsPro case study · Ali Ahmed',
  description: 'one home screen, designed three times, and the one that won.',
}

const OLD: Note[] = [
  {
    says: 'a button for maps. foreshadowing',
    at: [-212, 210, 148],
    draw: 'M-52 226C-20 218 30 224 66 248M66 248L63 238M66 248L55 248',
  },
]

export default function OpsPro() {
  return (
    <Study
      name="opspro"
      cover={{ mark: '/work/opspro-mark.svg', size: [70, 42], ink: '#0f1a1a' }}
      intro="an app shift workers in the uae use to clock in, take a break and check when they can go home. it opens on one screen, and i redesigned that screen a lot."
      small="i did the design and built the screens. other engineers made the first version and the backend. october and november 2026, at wokeworks."
      jumps={[
        ['Before', '#before'],
        ['Ideas', '#ideas'],
        ['Final', '#final'],
      ]}
      next="stafford"
    >
      <Section id="before" label="Before">
        <div className="flex flex-col gap-8 sm:flex-row sm:items-center sm:gap-12">
          <div className="max-sm:mx-auto">
            <Pen notes={OLD} size={[217, 459]}>
              <Shell width={208} time="1:45">
                <Image
                  src="/work/opspro/old-on.webp"
                  alt="the old home screen, on shift"
                  width={W}
                  height={H}
                  unoptimized
                  className="absolute inset-0 size-full"
                />
              </Shell>
            </Pen>
          </div>
          <div className={`grid gap-3 ${TEXT}`}>
            <p>
              the old app did its job. it also had the personality of a parking ticket. every fact got its own box, the
              boxes were all about the same size, and you had to read the lot to find out if you were on shift.
            </p>
            <p>also the big round button moved around depending on what was above it. good luck, thumb.</p>
          </div>
        </div>
      </Section>

      <Section id="ideas" label="Three ideas" end="">
        <p className={TEXT}>
          the home screen only has to tell you one thing: are you on the clock or not. so obviously i designed it three
          times.
        </p>
        <Drawn />
      </Section>

      <Section id="final" label="The final one">
        <Playground>
          <div className="grid gap-3 text-body text-pretty">
            <p>
              the map won, and it went out on 23 november. it answers the first question everyone has, which is “why
              won’t this let me clock in”. you’re in the wrong place. it’s a circle. walk into the circle.
            </p>
            <p>this one works, so you can do a whole shift without leaving your chair.</p>
          </div>
        </Playground>
      </Section>
    </Study>
  )
}
