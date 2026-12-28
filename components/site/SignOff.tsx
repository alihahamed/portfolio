'use client'

import { useRef, useState } from 'react'
import Section from '@/components/site/Section'
import { LINKS } from '@/components/site/Socials'

// The end of the page, just before the desk: a card in the same hairline box as the contributions graph. On top his
// email (clicking it opens a new mail) with a copy button at its end, and when he'll reply; under a rule, his other
// links as a row of equal cells, an icon over a word, big enough to tap on a phone.
const EMAIL = 'aliahmedyus@gmail.com'
const CELLS = LINKS.filter(([label]) => label !== 'Email')

// the two icons the copy button turns between, stacked; the one not showing shrinks and blurs away
const SWAP = 'absolute inset-0 m-auto size-4 transition-[opacity,scale,filter] duration-200 ease-soft motion-reduce:transition-none'
const SHOWN = 'scale-100 opacity-100 blur-0'
const HIDDEN = 'scale-50 opacity-0 blur-[2px]'

export default function SignOff() {
  const [copied, setCopied] = useState(false)
  const reset = useRef(0)
  const copy = () =>
    navigator.clipboard
      ?.writeText(EMAIL)
      .then(() => {
        setCopied(true)
        clearTimeout(reset.current)
        reset.current = window.setTimeout(() => setCopied(false), 1500)
      })
      .catch(() => {}) // no clipboard (an insecure page, or refused): the address is still there to select
  return (
    <Section id="hi" label="Say hi">
      <div className="ring-1 ring-line ring-inset">
        <div className="p-4">
          {/* on a phone the address shrinks with the screen (to 15px at the narrowest) so it's always whole on one line,
              and the button's icon sits on the box's padding edge, its tap area running into the padding */}
          <div className="flex items-center justify-between gap-1">
            <a
              href={`mailto:${EMAIL}`}
              className="-my-2 min-w-0 truncate py-2 text-[clamp(0.875rem,4.8vw,1.25rem)] leading-7 font-medium tracking-[-0.02em] transition-opacity duration-150 hover:opacity-70 sm:text-name"
            >
              {EMAIL}
            </a>
            <button
              type="button"
              onClick={copy}
              aria-label="Copy email address"
              className="relative -mr-2.5 grid size-9 shrink-0 cursor-pointer before:absolute before:-inset-1 place-items-center text-muted transition-[color,scale] duration-150 ease-soft hover:text-fg active:scale-[0.9]"
            >
              {/* two overlapping squares */}
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true" className={`${SWAP} ${copied ? HIDDEN : SHOWN}`}>
                <path d="M8.5 8.5h12v12h-12z" />
                <path d="M15.5 8.5v-5h-12v12h5" />
              </svg>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true" className={`${SWAP} text-fg ${copied ? SHOWN : HIDDEN}`}>
                <path d="m4 12.5 5 5 11-11" />
              </svg>
              {/* the site's tooltip, inside out, above the button while the check shows */}
              <span
                aria-live="polite"
                className={`pointer-events-none absolute bottom-full left-1/2 mb-1 origin-bottom -translate-x-1/2 bg-fg px-2 py-1 text-label whitespace-nowrap text-bg lowercase transition-[opacity,scale] duration-150 ease-soft ${copied ? 'scale-100 opacity-100' : 'scale-[0.97] opacity-0'}`}
              >
                {copied ? 'copied' : ''}
              </span>
            </button>
          </div>
          <p className="mt-1 text-small text-muted lowercase">Replies within a day, usually much sooner.</p>
        </div>
        <ul className="grid grid-cols-4 border-t border-line" data-why="four equal cells, each at least 44px tall, so every link is easy to tap.">
          {CELLS.map(([label, , href, icon], n) => (
            <li key={label} className={n ? 'border-l border-line' : ''}>
              <a
                href={href}
                target="_blank"
                rel="noreferrer"
                className="flex flex-col items-center gap-2 py-4 text-label text-muted lowercase transition-[color,background-color] duration-150 ease-soft hover:bg-fg/5 hover:text-fg focus-visible:text-fg active:bg-fg/10"
              >
                <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className="size-4">
                  {icon}
                </svg>
                {label}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </Section>
  )
}
