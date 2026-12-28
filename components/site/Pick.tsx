'use client'

import { useEffect, useRef, useState } from 'react'

// A switch between a few names: a box like the dock's, with a square on each corner, and a block that slides behind the one
// that's on.
const NODE = 'absolute z-10 size-[5px] bg-fg'

export default function Pick<T extends string>({
  label,
  names,
  on,
  onPick,
}: {
  label: string
  names: readonly T[]
  on: T
  onPick: (name: T) => void
}) {
  const buttons = useRef<(HTMLButtonElement | null)[]>([])
  const [patch, setPatch] = useState({ left: 0, width: 0 })
  const n = names.indexOf(on)
  useEffect(() => {
    const { offsetLeft: left, offsetWidth: width } = buttons.current[n]!
    setPatch({ left, width })
  }, [n])
  return (
    <div role="group" aria-label={label} className="relative flex w-max shrink-0 border border-line">
      <span aria-hidden="true" className={`${NODE} -top-[3px] -left-[3px]`} />
      <span aria-hidden="true" className={`${NODE} -top-[3px] -right-[3px]`} />
      <span aria-hidden="true" className={`${NODE} -bottom-[3px] -left-[3px]`} />
      <span aria-hidden="true" className={`${NODE} -right-[3px] -bottom-[3px]`} />
      <span
        aria-hidden="true"
        className="absolute inset-y-[3px] left-0 bg-fg transition-[translate,width] duration-300 ease-soft motion-reduce:transition-none"
        style={{ width: Math.max(0, patch.width - 6), translate: `${patch.left + 3}px 0` }}
      />
      {names.map((name, i) => (
        <button
          key={name}
          ref={(el) => {
            buttons.current[i] = el
          }}
          type="button"
          aria-pressed={i === n}
          onClick={() => onPick(name)}
          className="relative h-9 cursor-pointer px-3.5 text-label max-[344px]:px-2.5 whitespace-nowrap text-fg/70 transition-colors duration-150 hover:text-fg aria-pressed:text-bg pointer-coarse:h-11"
        >
          {name}
        </button>
      ))}
    </div>
  )
}
