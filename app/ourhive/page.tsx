import type { Metadata } from 'next'
import Keyboard from '@/components/ourhive/Keyboard'
import { Iphone, Pages, Phones } from '@/components/site/Screens'
import Section from '@/components/site/Section'
import Study, { TEXT } from '@/components/site/Study'
import Zoom from '@/components/site/Zoom'

// OurHive: the app, the website and the admin portal, and how they got the way they are. The screens called "now" are the
// real app and portal on made-up data, photographed on 28 December 2026.
export const metadata: Metadata = {
  title: 'OurHive case study · Ali Ahmed',
  description: 'a carpool app that became an app for any group you’re in, and the changes on the way.',
}

const W = '/work/ourhive/'
const Words = ({ children }: { children: React.ReactNode }) => (
  <div className={`grid content-start gap-3 ${TEXT}`}>{children}</div>
)
const After = ({ children }: { children: React.ReactNode }) => <div className={`mt-8 grid gap-3 ${TEXT}`}>{children}</div>

// How the app was going to check who you are, day by day, and what was wrong with each.
const PLANS = [
  ['4 oct', 'a code by text or email, clara picks', 'the app matches you to a school’s list by email, so a phone number doesn’t help there'],
  ['5 oct', 'a code by email', 'a phone can fill in a texted code for you, which is less to do'],
  ['5 oct, evening', 'a code by text, and a link by email to tap later', 'the founder wanted the whole app to move to email'],
  ['6 oct', 'a code by email', 'the app wasn’t ready for that yet'],
  ['7 oct', 'a phone number and a password', 'it matched the app we already had, but the founder wanted both your phone and your email checked'],
  ['8 oct', 'two codes, one by text and one by email', 'too much typing before you’ve even seen the app'],
  ['12 oct', 'one code, by email', 'this is what it does today'],
]

export default function OurHive() {
  return (
    <Study
      name="ourhive"
      cover={{ mark: `${W}mark.svg`, size: [36, 40], ink: '#222220' }}
      intro="an app for groups you’re already in, like a school, a soccer club or an apartment building. people use it to ask for help, sell a bike, sign up for the bake sale and talk. it used to be a carpool app."
      small="i’ve been redesigning the app, the website and the admin portal since october 2026. i built the website and a lot of the app’s screens. the founder built the portal and the backend. the people in these screens are made up."
      jumps={[
        ['Before', '#before'],
        ['Honeycomb', '#honeycomb'],
        ['Portal', '#portal'],
      ]}
      next="opspro"
    >
      <Section id="before" label="Before">
        <Words>
          <p>
            this is what i started with. it was made for sharing school runs, so it opened on a map of people who needed a
            ride. there was a tab for families and a tab for schedules, and the main thing you could post was a carpool
            request.
          </p>
          <p>
            i got stuck in that too. my first version of the sign up was all rides, seats and drive times. later the same
            day it clicked that the new app was for any kind of group, so i spent the evening rewriting about ten screens
            i’d only just finished.
          </p>
        </Words>
        <Phones
          shots={[
            { src: `${W}before-home.webp`, says: 'home. 13 people looking for a lift' },
            { src: `${W}before-schedule.webp`, says: 'schedule. mostly about driving' },
            { src: `${W}before-request.webp`, says: 'the one thing you could ask for' },
          ]}
        />
      </Section>

      <Section id="preview" label="The screen before you join">
        <Words>
          <p>
            you find your school, and you want to see if it’s the right one before you ask to join. i wanted that screen to
            feel friendly, so i put members’ faces on it, how far away they lived, and a post from that week.
          </p>
          <p>
            the founder pointed out that i was showing real parents to someone who hadn’t been let in yet. the post went
            first, then the distances. we swapped the faces for stock photos, and that was wrong too, because now a real
            school’s page had made up parents on it.
          </p>
          <p>
            what’s left is how many families are in, which rooms there are, and a line saying names and chats show once
            you’re in. if there are only a couple of people so far, it says it’s just started and leaves the number out.
          </p>
        </Words>
        <Phones
          shots={[
            { src: `${W}find.webp`, says: 'find your group' },
            { src: `${W}preview.webp`, says: 'the question marks used to be faces' },
            { src: `${W}email.webp`, says: 'then it asks for your email' },
          ]}
        />
      </Section>

      <Section id="code" label="Checking it’s you">
        <div className="grid gap-8 sm:grid-cols-[1fr_12.5rem]">
          <Words>
            <p>
              say clara asks to join her son’s school. before anyone there sees her request, the app has to check the
              contact details she gave are hers. so it sends her a short code and she types it in.
            </p>
            <p>
              the hard part was where to send it. by email, by text, or both? every answer broke something for someone, and
              the founder and i changed the plan six times between 4 and 12 october.
            </p>
            <p>
              i didn’t want two codes, because i think that’s where people give up. the founder wanted email, because a
              school already has its parents’ emails on a list, and if clara’s is on it, the app knows she belongs there.
              one code by email covers both.
            </p>
          </Words>
          <figure className="max-w-50">
            <Iphone>
              <Zoom src={`${W}code.webp`} alt="what clara sees now" size={[804, 1748]} sizes="200px" phone />
            </Iphone>
            <figcaption className="mt-3 font-hand text-note text-ink">what clara sees now</figcaption>
          </figure>
        </div>
        <table className="mt-8 w-full text-left text-small">
          <thead className="text-label text-muted">
            <tr>
              <th className="w-1/2 pb-2 font-medium">what we planned</th>
              <th className="pb-2 font-medium">why it changed</th>
            </tr>
          </thead>
          <tbody>
            {PLANS.map(([day, plan, why], n) => {
              const now = n === PLANS.length - 1
              return (
                <tr key={day} className={`border-t border-line align-top ${now ? 'font-medium' : ''}`}>
                  <td className="py-2.5 pr-4">
                    <span className="block text-label font-normal text-muted">{day}</span>
                    <span className={now ? 'text-ink' : ''}>{plan}</span>
                  </td>
                  <td className={`py-2.5 ${now ? '' : 'text-muted'}`}>{why}</td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </Section>

      <Section id="let-in" label="Who lets you in">
        <Words>
          <p>
            a lot of these groups are started by a parent, so there’s no office to check who’s who. the founder’s question
            was how that parent is meant to know a request is real.
          </p>
          <p>
            my idea was vouching. you send your request to someone you know inside, they say they know you, and the admin
            still decides. he took it further: members can already invite people with a code, so they should be able to let
            someone in as well. so that’s how it works now. i added a screen that asks if you’re sure, because letting
            someone into a school group shouldn’t be one tap. verified schools still check everyone themselves, in the
            portal.
          </p>
          <p>
            i also had a whole flow for linking two parents to the same kid, so noah wouldn’t show up twice. it needed its
            own backend and the screen never looked right, so i deleted it.
          </p>
        </Words>
        <Phones
          shots={[
            { src: `${W}vouch.webp`, says: 'clara’s friend gets this' },
            { src: `${W}vouch-sure.webp`, says: 'the “are you sure”' },
            { src: `${W}in.webp`, says: 'and she’s in' },
          ]}
        />
      </Section>

      <Section id="honeycomb" label="Too much honeycomb">
        <Words>
          <p>
            it’s called ourhive, so you can guess. by the middle of november the buttons were 3d hexagons, the top of the
            app was black, and the corners were cut off at an angle.
          </p>
          <p>
            on 18 november the founder sent me notes from himself and two others who had it on their phones. one of them
            said it looked like a gaming app, and the hexagon buttons were the first thing they’d change. the founder
            thought the black was too stark and the sharp corners broke everything up. this is an app where parents sort out
            a bake sale.
          </p>
          <p>
            i made three softer ones that day. then we all got on a call, and by the afternoon i was drawing it black again.
          </p>
          <p>
            the first four below are rough mockups. i made them quickly, just to see how each idea would look on the page,
            so they’re half empty. number five is the black one, and six is the real app.
          </p>
        </Words>
        <Phones
          shots={[
            { src: `${W}home-1.webp`, says: '1. rough mockup, 15 november' },
            { src: `${W}home-2.webp`, says: '2. rough mockup, a warm haze' },
            { src: `${W}home-3.webp`, says: '3. rough mockup, all honey' },
            { src: `${W}home-4.webp`, says: '4. rough mockup, a white sheet' },
            { src: `${W}home-5.webp`, says: '5. black again, in figma' },
            { src: `${W}home.webp`, says: '6. the app now' },
          ]}
        />
        <After>
          <p>
            the black lasted three more days. home got the same pale top as the chats page, which people already liked.
            people’s pictures had already gone from hexagons to circles, and in december that became a rule for the whole
            app: a circle is a person, and a hexagon is a place, a button or the logo.
          </p>
          <p>
            then in december the founder said the old hexagon buttons were nicer than my new ones, so those came back.
          </p>
        </After>
      </Section>

      <Section id="posts" label="Whose post is this">
        <Words>
          <p>
            most people who’ll use ourhive are coming from a whatsapp group. so i took whatsapp’s polls and signupgenius,
            which people use for things like bake sales, and put every step next to mine in figma.
          </p>
          <p>
            then i had the opposite problem and kept ending up too close to whatsapp. i redrew the replies, the “forwarded”
            label and the two ticks for seen, all for that reason.
          </p>
          <p>
            the posts took longer. each kind had a coloured band across the top, blue for announcements and pink for asks,
            and nobody liked it. i drew four new ones and didn’t like any of those. then i tried a wax seal on the corner of
            the card, and moved it around for a day.
          </p>
          <p>
            in december the founder said he still couldn’t look at a card and tell who it’s from or what they need. so the
            person comes first now, then what they’re asking, how many have answered, and one button.
          </p>
          <p>
            those cards were easier to read, but home was still too busy. we tried shorter cards and then plain rows, and
            rows won: a face, what it is, when it is, and one button. the founder built that one and it went in at the end
            of december. the full card is still there when you open the list.
          </p>
        </Words>
        <Phones
          shots={[
            { src: `${W}seal.webp`, says: 'november, with the seal on the corner' },
            { src: `${W}posts.webp`, says: 'the card now' },
            { src: `${W}home.webp`, says: 'home now, as rows' },
          ]}
        />
      </Section>

      <Section id="portal" label="The portal">
        <Words>
          <p>
            whoever runs a group does it from a website. i designed this one and the founder built it. when i got it, it
            opened on a page of zeros and an empty map.
          </p>
          <p>
            before anything got built i explored a few directions in figma. a cream one was boring. a dark one with glowing
            hexagons looked good for about a minute, and then you tried to read it. (this was october. you’d think i’d have
            remembered by november.) the light one is the direction we kept.
          </p>
        </Words>
        <Pages
          shots={[
            { src: `${W}portal-given.webp`, says: 'the portal i was given', size: [1425, 953] },
            { src: `${W}portal-dark.webp`, says: 'exploring: dark', size: [1100, 702] },
            { src: `${W}portal-light.webp`, says: 'exploring: light, the one we kept', size: [1100, 690] },
            { src: `${W}portal-cells.webp`, says: 'exploring: one cell for every member', size: [1440, 900] },
          ]}
        />
        <After>
          <p>
            the last one had a honeycomb with a cell for every member, coloured in by who’s active and who’s still waiting.
            i liked it a lot, but it only ever existed in figma. the founder went with three plain sections, and i redrew
            mine to match. his rule for the portal was that it should give admins less work, so it opens on what’s waiting
            for them: people asking to join, drafts to approve, messages someone reported. the numbers come after.
          </p>
        </After>
        <Pages wide shots={[{ src: `${W}portal.webp`, says: 'the overview today' }]} />
      </Section>

      <Section id="website" label="The website">
        <Words>
          <p>
            this one i designed and built. the founder had a first draft, and it was clear, but it could have been for any
            software company. my first go at the top of the page had a yellow circle, some rings, a floating message and an
            app icon. i took out all four. what’s left is the phone, a hand holding it, and the headline split around them.
          </p>
        </Words>
        <Pages
          shots={[
            { src: `${W}site-draft.webp`, says: 'the first draft', size: [1425, 890] },
            { src: `${W}site-first.webp`, says: 'my first go', size: [1425, 900] },
          ]}
        />
        <Pages wide shots={[{ src: `${W}site.webp`, says: 'the website today' }]} />
        <After>
          <p>
            we also went back and forth on scrolling. the founder made the page stop at each section, because people were
            scrolling past the point. to me it felt like a slideshow, so i took it out and worked on the sections instead.
          </p>
        </After>
      </Section>

      <Section id="polish" label="Polish or redesign">
        <Words>
          <p>
            at the start of december i rebuilt the sign up and the chat rooms and sent it over as polish. he wrote back that
            it was a redesign, that he liked the old background and layout, and launch was a few weeks away.
          </p>
          <p>
            so i closed it and started again from his version. first i brought over the parts nobody had a problem with,
            like the buttons, the type and how sheets open. then i put my layouts back one screen at a time, in his colours.
            that went in on 14 december, layouts included.
          </p>
        </Words>
      </Section>

      <Section id="feel" label="A website that has to feel like an app">
        <Words>
          <p>
            the app is built with capacitor, which means it’s a website running inside an iphone and android app. that’s
            good for a small team, because you write it once. the catch is that things an iphone app gets for free, like
            smooth sheets and a keyboard that behaves, are your job.
          </p>
          <p>
            speed came first. sheets and screen changes weren’t smooth on an iphone, mostly because of the shadows. the
            phone was redrawing every soft shadow on every frame, and the big sheets were also redrawing the corners of the
            page behind them. one tap could freeze the app for anywhere from a third of a second to a full second. i now
            draw each shadow once and keep it as a picture, and in the same test most taps are down to about a tenth of a
            second or less.
          </p>
          <p>
            the keyboard was next. capacitor’s keyboard plugin only makes room about a fifth of a second after the keyboard
            is already up. so the button you needed got covered, and then everything jumped. i turned that part off and made
            the page move together with the keyboard.
          </p>
        </Words>
        <Keyboard />
        <After>
          <p>
            that didn’t fix it in one go. to stop the short sheets jumping, i switched off the way the sheet library handles
            the keyboard. that helped those and broke the tall ones in safari, where the whole page now slid away behind the
            sheet, so i had to write that part myself. there are three rules now. the button always sits right above the
            keyboard, only the sheet moves and never the page behind it, and there’s a test that checks a sheet stays still
            while you tap around in it.
          </p>
          <p>
            buttons needed work too. they shrink a little under your finger, which feels right until you swipe back and the
            button you pressed is still small. now it lets go before the next screen slides in.
          </p>
          <p>
            i’d also added entrances where the title fades in, then the text, then the button. it looked nice, and it’s
            exactly what websites do. on an iphone a screen arrives in one piece, so at the end of december i took nearly
            all of mine out.
          </p>
        </After>
      </Section>

      <Section id="names" label="The worst names i could think of">
        <Words>
          <p>
            i filled every screen with bad data to see what broke. the residents of 1120 northwest bartholomew avenue
            cooperative housing corporation did not fit anywhere.
          </p>
        </Words>
        <Pages wide shots={[{ src: `${W}names.webp`, says: 'before i fixed it', size: [1800, 636] }]} />
        <After>
          <p>
            the scariest one was a double tap. the second tap landed on the next screen while it was still sliding in, so
            you could let a stranger into a school group by accident. screens now ignore a second tap in the same place for
            just over half a second.
          </p>
        </After>
      </Section>

      <Section id="next" label="What i’d do next">
        <p className={TEXT}>
          i’d watch a few parents use it. all the feedback here came from the founder and a few people around the team, so i
          still don’t know what someone does the first time they open it on their own.
        </p>
      </Section>
    </Study>
  )
}
