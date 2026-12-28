'use client'

import { useEffect, useRef, useState } from 'react'
import { fix } from './typo'

// The redesigned card for InboxValid's free check, working, in their colours. It only looks for typos: there's no
// mailbox check behind it, and it says so. Changing the address clears the last result, so the two never disagree.
const LOOKS_RIGHT = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const BUTTON =
  'min-h-11 rounded-[9px] px-4 text-sm font-medium transition-[scale,background-color] duration-150 ease-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1f5fe0] active:scale-[0.97]'

export default function Check() {
  const [email, setEmail] = useState('hello@gmial.com')
  const [checked, setChecked] = useState<string | null>('hello@gmial.com')
  const [busy, setBusy] = useState(false)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  useEffect(() => () => clearTimeout(timer.current), [])

  const change = (to: string) => {
    clearTimeout(timer.current)
    setBusy(false)
    setChecked(null)
    setEmail(to)
  }
  const check = (address: string) => {
    if (!address.trim()) return
    change(address.trim())
    setBusy(true)
    timer.current = setTimeout(() => {
      setBusy(false)
      setChecked(address.trim())
    }, 500)
  }

  const valid = checked !== null && LOOKS_RIGHT.test(checked)
  const typo = valid ? fix(checked) : null

  return (
    <div className="mx-auto w-full max-w-[420px] rounded-[20px] bg-white p-5 text-[#0f1b3d] sm:p-6">
      <h3 className="text-base font-medium tracking-[-0.01em]">Check an email address</h3>
      <p className="text-small text-[#5a6785]">Free, no account needed</p>

      <form
        noValidate
        onSubmit={(e) => {
          e.preventDefault()
          check(email)
        }}
        className="mt-4 flex items-center gap-2 rounded-xl border border-[#c3d0ea] p-1.5 pl-3.5 focus-within:border-[#1f5fe0]"
      >
        <input
          type="email"
          aria-label="Email address"
          placeholder="name@example.com"
          autoComplete="off"
          spellCheck={false}
          value={email}
          onChange={(e) => change(e.target.value)}
          className="min-h-11 min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-[#5a6785]"
        />
        <button className={`${BUTTON} bg-[#edf2fc] text-[#1b3f94] hover:bg-[#e0e9fb]`}>Check</button>
      </form>

      <div aria-live="polite" className="mt-5 min-h-[9.5rem]">
        {busy && <p className="text-body text-[#5a6785]">Checking…</p>}
        {checked !== null && (
          <div
            key={checked}
            className="transition-[opacity,translate] duration-200 ease-soft motion-reduce:transition-none starting:translate-y-1 starting:opacity-0"
          >
            {typo ? (
              <>
                <h4 className="text-[1.0625rem] font-medium tracking-[-0.01em] text-[#b3261e]">
                  This address won’t work
                </h4>
                <p className="mt-1 text-body text-[#46536f]">{typo.domain} looks like a typo.</p>
                <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-[#f1f5fe] p-3 pl-4">
                  <p className="min-w-0">
                    <span className="block text-small text-[#5a6785]">Did you mean</span>
                    <span className="font-medium break-all">
                      {typo.name}@
                      <mark className="rounded bg-[#dcf3e4] px-[3px] py-px text-[#14683a]">{typo.right}</mark>
                    </span>
                  </p>
                  <button
                    type="button"
                    onClick={() => check(`${typo.name}@${typo.right}`)}
                    className={`${BUTTON} bg-[#1f5fe0] text-white hover:bg-[#1a53c6]`}
                  >
                    Check this one
                  </button>
                </div>
              </>
            ) : valid ? (
              <>
                <h4 className="text-[1.0625rem] font-medium tracking-[-0.01em]">No typo found</h4>
                <p className="mt-1 text-body text-[#46536f]">
                  This demo stops here. The real one would check the mailbox next.
                </p>
              </>
            ) : (
              <>
                <h4 className="text-[1.0625rem] font-medium tracking-[-0.01em] text-[#b3261e]">
                  This isn’t an email address
                </h4>
                <p className="mt-1 text-body text-[#46536f]">It should look like name@example.com.</p>
              </>
            )}
          </div>
        )}
      </div>

      <p className="mt-4 border-t border-[#e6ebf6] pt-4 text-small text-[#5a6785]">3 free checks a day</p>
    </div>
  )
}
