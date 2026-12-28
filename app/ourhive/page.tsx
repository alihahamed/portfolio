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
    </Study>
  )
}
