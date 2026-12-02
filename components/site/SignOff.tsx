'use client'

import { useState } from 'react'
import Section from '@/components/site/Section'
import Socials from '@/components/site/Socials'

// The end of the page, just before the desk: when he'll reply, then his email at the size of his name in the intro,
// so the page opens on his name and closes on his address, with a button beside it that copies it (clicking the
// address itself opens a new mail), and his socials on the right, the same row as in the intro, less the email.
const EMAIL = 'aliahmedyus@gmail.com'

export default function SignOff() {
  const [copied, setCopied] = useState(false)
  const copy = () =>
    navigator.clipboard
      ?.writeText(EMAIL)
      .then(() => {
        setCopied(true)
        setTimeout(() => setCopied(false), 1600)
      })
      .catch(() => {}) // no clipboard (an insecure page, or refused): the address is still there to select
  return (
    <Section id="hi" label="Say hi">
      <p className="text-small text-muted lowercase">Replies within a day, usually much sooner.</p>
      <div className="mt-2 flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <a href={`mailto:${EMAIL}`} className="text-name transition-opacity duration-150 hover:opacity-70">
            {EMAIL}
          </a>
          <button
            type="button"
            onClick={copy}
            aria-label={copied ? 'Email address copied' : 'Copy email address'}
            className="cursor-pointer bg-fg px-2 py-1 text-label text-bg lowercase transition-[scale] duration-150 ease-soft active:scale-[0.97]"
          >
            <span aria-live="polite">{copied ? 'copied' : 'copy'}</span>
          </button>
        </div>
        <Socials skip={['Email']} className="-mx-1" />
      </div>
    </Section>
  )
}
