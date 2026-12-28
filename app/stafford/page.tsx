import type { Metadata } from 'next'
import Glass from '@/components/stafford/Glass'
import Loupe from '@/components/stafford/Loupe'
import Os from '@/components/stafford/Os'
import Shot from '@/components/stafford/Shot'
import Wipe from '@/components/stafford/Wipe'
import Pen, { type Note } from '@/components/site/Pen'
import Section from '@/components/site/Section'
import Study, { TEXT, WIDE } from '@/components/site/Study'

// Stafford's sales dashboard, before and after. Every screen is the app itself, full of the same invented people.
export const metadata: Metadata = {
  title: 'Stafford case study · Ali Ahmed',
  description: 'a sales dashboard, and an attempt at liquid glass in a browser that has never heard of it.',
}

const OLD: Note[] = [
  {
    says: 'hi shadcn',
    at: [-334, 176, 244],
    draw: 'M-78 196C-56 190 -36 194 -12 208M-12 208L-20 191M-12 208L-31 210',
  },
  {
    says: '80, 16, 20, 24. cool. and?',
    at: [1530, 196, 260],
    draw: 'M938 260C850 244 520 242 436 252C388 260 388 292 462 300C600 309 866 307 938 295C976 285 962 256 888 247M1518 222C1380 196 1120 212 984 266M984 266L992 248M984 266L1003 271',
  },
  {
    says: '12 days late. maybe open with that',
    at: [1530, 610, 260],
    draw: 'M1518 640C1440 630 1330 640 1252 674M1252 674L1262 657M1252 674L1271 679',
  },
]

export default function Stafford() {
  return (
    <Study
      name="stafford"
      cover={{ mark: '/work/stafford-mark.png', size: [38, 46], ink: '#fff' }}
      intro="stafford’s sales team calls people who asked about an mba once and then vanished. this dashboard tells them who to bug next."
      small="i redesigned it and built the front of it. most of the backend was the rest of the team, luckily for everyone. august and september 2026, at wokeworks. the people in these screens are made up, please don’t call them."
      jumps={[
        ['Before', '#before'],
        ['After', '#after'],
        ['Leads', '#leads'],
      ]}
      next="ourhive"
    >
      <Section id="before" label="Before" end="">
        <p className={TEXT}>
          you’ve used this dashboard before. maybe not this exact one, but you have. black sidebar, white page, a big
          hello, and then you scroll down and find out you’re twelve days late on something.
        </p>
        <div className={WIDE}>
          <Pen notes={OLD} on="light">
            <Loupe id="loupe-old" big={<Shot name="old-home" big />}>
              <div className="aspect-16/10 border-t border-line">
                <Shot name="old-home" alt="the old dashboard, white with a black sidebar" />
              </div>
            </Loupe>
          </Pen>
        </div>
      </Section>

      <Section id="after" label="After" end="">
        <div className={`grid gap-3 ${TEXT}`}>
          <p>
            the client wanted liquid glass, like on an iphone. apple keeps that for its own apps, and there’s no api for
            it on the web or in react. so i spent a good chunk of august convincing css that it’s glass. it even bends
            what’s behind it, but only in chrome. safari and firefox get a blur and we don’t talk about it.
          </p>
          <p>
            i also wanted it to feel like an os instead of a website, so the bar and the background stay put and only
            the page changes. the buttons up there work, go click them.
          </p>
        </div>
        <div className={WIDE}>
          <Os />
        </div>
      </Section>

      <Section id="leads" label="The leads page" end="">
        <p className={TEXT}>
          the old one opened with a pile of filters, so step one was working out what you were even looking for. the new
          one just says it: twelve hot leads, and nobody has talked to them. drag across to compare.
        </p>
        <div className={WIDE}>
          <Wipe screen="leads" />
        </div>
      </Section>

      <Section id="lead" label="One lead" end="">
        <p className={TEXT}>
          this is liam. he’s hot. that’s his lead score, calm down. the old page knew all this about him too, it just
          gave most of the space to an empty box. the new one starts with why he went quiet and what changed, and keeps
          the next person to call right there on the left.
        </p>
        <div className={WIDE}>
          <Wipe screen="lead" />
        </div>
      </Section>

      <Section id="text" label="The catch" end="">
        <p className={TEXT}>
          glass is see-through, which turns out to be a problem when there’s writing on it. drag this note over the
          table and try to keep reading. so the bar and the buttons got to stay glass, and anything you have to read or
          type in sits on something solid.
        </p>
        <div className={WIDE}>
          <Glass />
        </div>
      </Section>
    </Study>
  )
}
