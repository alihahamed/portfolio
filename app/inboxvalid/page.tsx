/* eslint-disable @next/next/no-img-element -- made by hand at the size it's shown */
import type { Metadata } from 'next'
import { Link } from 'next-transition-router'
import Check from '@/components/inboxvalid/Check'
import Dock from '@/components/site/Dock'
import Section, { HIT } from '@/components/site/Section'
import Sheet from '@/components/site/Sheet'
import SignOff from '@/components/site/SignOff'
import { TEXT, WIDE } from '@/components/site/Study'

// A review of InboxValid's free check, with one card of it redesigned, for a job application. Nothing on the site links
// here and search engines are asked to leave it out.
export const metadata: Metadata = {
  title: 'InboxValid review · Ali Ahmed',
  description: 'notes on inboxvalid’s free email check, and a redesign of its result.',
  robots: { index: false, follow: false },
}

const CHANGES = [
  [
    'Show the fix',
    'i checked hello@gmial.com, a common typo. it said “invalid”, and the suggested fix was in a report you unlock with your email. a typo is easy to put right, so i’d show the fix straight away. zerobounce and kickbox both return one in their api.',
  ],
  [
    'Say why',
    'the page says every result comes with a reason, but the free check only gives you one word. i’d show the reason for free, and ask for an email when someone wants to check a whole list.',
  ],
  [
    'Close the chat',
    'on a laptop the chat message covers half of the “show full report” button. i’d keep it closed until someone opens it.',
  ],
  [
    'Move it up on phones',
    'on a phone you have to scroll to find the email box. it’s the best part of the page, so i’d put it right under the headline.',
  ],
  [
    'Explain the credits',
    'sign up promises 10,000 free credits, and the pricing page says 100 a day. i’d say both in the same place.',
  ],
]

export default function InboxValid() {
  return (
    <div className="overflow-clip px-2 sm:px-4">
      <Sheet>
        <header className="px-4 pt-4 pb-12 sm:px-6">
          <Link href="/" className={`${HIT} relative text-label text-muted lowercase transition-colors duration-150 hover:text-fg`}>
            ali ahmed
          </Link>
          <div className="mt-16 grid gap-x-8 gap-y-4 sm:grid-cols-[1fr_24rem]">
            <h1 className="text-[2.75rem] leading-none font-medium tracking-[-0.04em]">inboxvalid review</h1>
            <div className="grid gap-3 sm:pt-2">
              <p className="text-body text-pretty">
                inboxvalid checks if an email address is real. i tried the free check on its home page and redesigned
                the result.
              </p>
              <p className="text-small text-pretty text-muted">
                made for my application to tvaram in december 2026. i only looked at what you can see without an account.
              </p>
            </div>
          </div>
        </header>

        <Section id="redesign" label="Redesign" end="">
          <p className={TEXT}>
            this works, so you can type in your own. it looks for typos in common domains, and it doesn’t check the
            mailbox.
          </p>
          <div className={`${WIDE} border-t border-line bg-[#121c38] px-4 py-12`}>
            <Check />
          </div>
        </Section>

        <Section id="now" label="Now" end="">
          <p className={TEXT}>the same address on inboxvalid.com, on 28 december.</p>
          <div className={`${WIDE} border-t border-line bg-[#121c38]`}>
            <img
              src="/work/inboxvalid/now.webp"
              alt="inboxvalid’s card says hello@gmial.com is invalid and asks for an email to see the full report. a chat message covers half of the button."
              width={1020}
              height={1290}
              loading="lazy"
              className="mx-auto block h-auto w-full max-w-[510px] sm:[mask-image:linear-gradient(to_right,transparent,#000_3%,#000_96%,transparent)]"
            />
          </div>
        </Section>

        <Section id="changes" label="What i’d change">
          <ol>
            {CHANGES.map(([what, why]) => (
              <li
                key={what}
                className="grid gap-x-8 gap-y-1 border-t border-line py-4 first:border-0 first:pt-0 sm:grid-cols-[12rem_1fr]"
              >
                <h3 className="text-body font-medium lowercase">{what}</h3>
                <p className="text-body text-pretty text-muted">{why}</p>
              </li>
            ))}
          </ol>
        </Section>
        <SignOff />
        <div className="pb-28" />
      </Sheet>
      <Dock
        links={[
          ['Home', '/'],
          ['Redesign', '#redesign'],
          ['Changes', '#changes'],
          ['Say hi', '#hi'],
        ]}
      />
    </div>
  )
}
