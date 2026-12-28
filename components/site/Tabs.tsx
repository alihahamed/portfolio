'use client'

import { useEffect, useRef, useState } from 'react'

// A choice between a few names, in a row, with the dock's dot sliding under the one you're on.
export default function Tabs<T extends string>({
  label,
  names,
  on,
  onPick,
  marks,
}: {
  label: string
  names: readonly T[]
  on: T
  onPick: (name: T) => void
  marks?: Record<string, React.ReactNode> // drawn before each name, in grey until it's picked
}) {
  const buttons = useRef<(HTMLButtonElement | null)[]>([])
  const [dot, setDot] = useState(0)
  const n = names.indexOf(on)
  useEffect(() => {
    const button = buttons.current[n]!
    setDot(button.offsetLeft + button.offsetWidth / 2)
  }, [n])
  return (
    <div role="group" aria-label={label} className="relative -ml-2 flex w-max">
      {names.map((name, i) => (
        <button
          key={name}
          ref={(el) => {
            buttons.current[i] = el
          }}
          type="button"
          aria-pressed={i === n}
          onClick={() => onPick(name)}
          className="group flex h-10 cursor-pointer items-center gap-2 px-2 text-body font-medium whitespace-nowrap text-muted transition-colors duration-150 hover:text-fg aria-pressed:text-fg pointer-coarse:h-11"
        >
          {marks && (
            <span className="shrink-0 opacity-45 max-[344px]:hidden grayscale transition-[opacity,filter] duration-150 group-hover:opacity-100 group-hover:grayscale-0 group-aria-pressed:opacity-100 group-aria-pressed:grayscale-0">
              {marks[name]}
            </span>
          )}
          {name}
        </button>
      ))}
      <span
        aria-hidden="true"
        className={`absolute bottom-0 left-0 size-[3px] bg-fg transition-[translate] duration-300 ease-soft motion-reduce:transition-none ${dot ? '' : 'opacity-0'}`}
        style={{ translate: `${dot - 1.5}px 0` }}
      />
    </div>
  )
}
