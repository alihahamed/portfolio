import type { Metadata } from 'next'
import Image from 'next/image'
import Drawn from '@/components/opspro/Drawn'
import Playground from '@/components/opspro/Playground'
import Shell, { H, W } from '@/components/opspro/Shell'
import Pen, { type Note } from '@/components/site/Pen'
import { Phones, type Shot } from '@/components/site/Screens'
import Section from '@/components/site/Section'
import Study, { TEXT } from '@/components/site/Study'

// The home screen of the OpsPro app: the old one, three ideas for a new one, and the map, which is the one Ali stands by. (The
// app itself has moved on to a plainer home since, which the page says in a line.)
export const metadata: Metadata = {
  title: 'OpsPro case study · Ali Ahmed',
  description: 'one home screen, designed three times, and the map that won.',
}

const OLD: Note[] = [
  {
    says: 'a button for maps. foreshadowing',
    at: [-212, 210, 148],
    draw: 'M-52 226C-20 218 30 224 66 248M66 248L63 238M66 248L55 248',
  },
]
const shot = (src: string, says: string): Shot => ({ src: `/work/${src}.webp`, says, size: [780, 1688] })
const map = (state: string, says: string): Shot => ({ src: `/work/opspro/map-${state}.webp`, says })
const Words = ({ children }: { children: React.ReactNode }) => <div className={`grid gap-3 ${TEXT}`}>{children}</div>

export default function OpsPro() {
  return (
    <Study
      name="opspro"
      cover={{ mark: '/work/opspro-mark.svg', size: [70, 42], ink: '#0f1a1a' }}
      intro="an app shift workers in the uae use to clock in, take a break and check when they can go home. it opens on one screen, and i redesigned that screen a lot."
      small="i did the design and built the screens. other engineers made the first version and the backend. october and november 2026, at wokeworks. the shifts in these screens are made up."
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
          <Words>
            <p>
              the old app did its job. it also had the personality of a parking ticket. every fact got its own box, the
              boxes were all about the same size, and you had to read the lot to find out if you were on shift.
            </p>
            <p>also the big round button moved around depending on what was above it. good luck, thumb.</p>
          </Words>
        </div>
        <Phones
          shots={[
            shot('opspro/old-before', 'before a shift. the button’s in the middle'),
            shot('opspro/old-break', 'on a break. it moved down, and it’s orange'),
            shot('opspro/old-done', 'done. it’s gone home too'),
          ]}
        />
      </Section>

      <Section id="first" label="First try">
        <Words>
          <p>
            i redesigned it once in october, with big type, lots of white and one black button. the boxes went, and the
            biggest thing on the screen was now the thing you opened the app for.
          </p>
          <p>
            it was clear. then i used it on my own phone in november and it was so plain that i didn’t like any part of it.
          </p>
        </Words>
        <Phones
          shots={[
            shot('opspro/oct-before', 'before a shift'),
            shot('opspro/oct-on', 'on shift. the ring is how far in you are'),
            shot('opspro/oct-done', 'done. all the colour went here'),
          ]}
        />
      </Section>

      <Section id="ideas" label="Three ideas" end="">
        <p className={TEXT}>
          the home screen only has to tell you one thing: are you on the clock or not. so obviously i designed it three more
          times.
        </p>
        <Drawn />
      </Section>

      <Section id="final" label="The final one">
        <Playground>
          <div className="grid gap-3 text-body text-pretty">
            <p>
              signal was the sensible one. it’s one colour you can read from across the room, and it was the quickest to
              build. i picked the map anyway, because i really liked it.
            </p>
            <p>
              it shows you why you can’t clock in: you’re in the wrong place. it’s a circle. walk into the circle. this one
              works, so you can do a whole shift without leaving your chair.
            </p>
          </div>
        </Playground>
        <Phones
          shots={[
            map('on', 'on shift. the circle is your day'),
            map('break', 'on a break. it runs backwards'),
            map('done', 'done, and tomorrow’s store'),
          ]}
        />
      </Section>

      <Section id="circle" label="Getting the map right">
        <Words>
          <p>
            on a real phone the sheet covered most of the map, and you couldn’t move the part you could see. so the sheet
            stops at three heights now, and you can pull it down when you want the map.
          </p>
          <p>
            i left out directions inside the app. that’s what google maps is for, so there’s a button that opens it.
          </p>
          <p>
            then one of the engineers found something worse. the app drew the same 150 metre circle round every store, and
            the server had a different size for each one. so it could tell you you’re inside and then refuse to clock you in.
            now the circle you see is the one it checks.
          </p>
          <p>
            the app has moved to a plainer home screen since, because the client wanted less on it. this is the version i’d
            still pick.
          </p>
        </Words>
      </Section>

      <Section id="week" label="The week">
        <Words>
          <p>
            i went round in circles on this page. a card for every day was too heavy. a list with rings looked busy. it was
            still hard to read, so i tried bigger cards for today and for missed days, decided the previous one was better,
            and went back.
          </p>
          <p>
            missed shifts changed the most. they were orange, then a red box with the word missed in it. now it’s a plain row
            that says no clock-in was recorded. every day opens too, which a teammate asked for.
          </p>
        </Words>
        <Phones
          shots={[
            shot('opspro/old-week', 'the old one. a box for every day'),
            shot('opspro/map-week', 'then this. you can’t miss the missed one'),
            shot('opspro-app-5', 'and now'),
          ]}
        />
      </Section>

      <Section id="notifications" label="Notifications">
        <div className="sm:grid sm:grid-cols-3 sm:items-center sm:gap-x-6">
          <Words>
            <p>
              this is how you find out you’re covering someone tomorrow. every date was bright teal, and then every row was
              shouting.
            </p>
            <p>
              they’re grey now, and the colour is only on the newest one. if you delete one by accident you can undo it.
            </p>
          </Words>
          <div className="sm:col-span-2">
            <Phones
              two
              shots={[
                shot('opspro/oct-notifications', 'all of it shouting'),
                shot('opspro-app-6', 'only the newest one'),
              ]}
            />
          </div>
        </div>
      </Section>

      <Section id="setup" label="Setting up, and paperwork">
        <Words>
          <p>
            you set the app up once, with your number and a code from your supervisor. the logo is two rings, so one fills in
            when your number is right and the other when the code is.
          </p>
          <p>
            the documents page starts with what needs you, then what’s being checked, then what’s fine. nobody should have
            to scroll past a good passport to find out their id ran out.
          </p>
        </Words>
        <Phones
          shots={[
            shot('opspro-app-1', 'the first thing you see'),
            shot('opspro/setup', 'two rings, two things to get right'),
            shot('opspro-app-9', 'the expired one comes first'),
          ]}
        />
      </Section>

      <Section id="small" label="Small things">
        <Words>
          <p>
            you get one break a shift, so the app asks before it ends yours. on some android phones “take a break” was cut
            down to “take a”, which is less helpful.
          </p>
          <p>
            the app can lock itself. the lock is a teal roller shutter, like on a shop, and it bounces a little when it lands.
          </p>
        </Words>
      </Section>

      <Section id="next" label="What i’d do next">
        <p className={TEXT}>
          i only ever tested it on my own phone. the people it’s for are ten hours into a shift in a supermarket, so i’d go
          to a store and watch a few of them clock in.
        </p>
      </Section>
    </Study>
  )
}
