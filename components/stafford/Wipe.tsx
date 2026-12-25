'use client'

import { useEffect, useRef, useState } from 'react'
import Loupe from '@/components/stafford/Loupe'
import Shot from '@/components/stafford/Shot'

// One screen of the Stafford dashboard, the old design on the left of a line and the new one on the right, both showing
// the same people. Drag anywhere on it to move the line. The first time it's seen the new one comes in from the right.
const HALF = 50
const TAG = 'absolute bottom-3 bg-bg px-2 py-1 text-label text-fg lowercase transition-opacity duration-150'

// The two of them. Each is cut off at the line, since the white one would show as a bright edge round the dark one if it
// carried on under it. The white one has a hairline of its own, for a white page.
export const Halves = ({ screen, at, big = false }: { screen: string; at: number; big?: boolean }) => (
  <>
    <div className="absolute inset-0" style={{ clipPath: `inset(0 ${100 - at}% 0 0)` }}>
      <Shot name={`old-${screen}`} alt={big ? '' : `the old ${screen} screen, white with a black sidebar`} big={big} />
      <span aria-hidden="true" className="absolute inset-0 inset-ring inset-ring-black/10" />
    </div>
    <div className="absolute inset-0" style={{ clipPath: `inset(0 0 0 ${at}%)` }}>
      <Shot
        name={`new-${screen}`}
        alt={big ? '' : `the new ${screen} screen, dark glass with a bar along the top`}
        big={big}
      />
    </div>
  </>
)

export default function Wipe({ screen }: { screen: string }) {
  const box = useRef<HTMLDivElement>(null)
  const frame = useRef(0)
  const [at, setAt] = useState(100)

  useEffect(() => {
    const seen = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        seen.disconnect()
        if (matchMedia('(prefers-reduced-motion: reduce)').matches) return setAt(HALF)
        const began = performance.now()
        const step = (now: number) => {
          const p = Math.min(1, Math.max(0, now - began) / 1100)
          setAt(100 - HALF * (1 - (1 - p) ** 4))
          if (p < 1) frame.current = requestAnimationFrame(step)
        }
        frame.current = requestAnimationFrame(step)
      },
      { threshold: 0.5 },
    )
    seen.observe(box.current!)
    return () => {
      seen.disconnect()
      cancelAnimationFrame(frame.current)
    }
  }, [])

  const move = (e: React.PointerEvent) => {
    cancelAnimationFrame(frame.current)
    const { left, width } = box.current!.getBoundingClientRect()
    setAt(Math.min(100, Math.max(0, ((e.clientX - left) / width) * 100)))
  }
  return (
    <Loupe id={`loupe-${screen}`} big={<Halves screen={screen} at={at} big />}>
      <div
        ref={box}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId)
          move(e)
        }}
        onPointerMove={(e) => e.buttons && move(e)}
        className="relative aspect-16/10 cursor-ew-resize touch-pan-y overflow-hidden select-none"
      >
        <Halves screen={screen} at={at} />
        <span aria-hidden="true" className={`${TAG} left-3 ${at < 14 ? 'opacity-0' : ''}`}>
          before
        </span>
        <span aria-hidden="true" className={`${TAG} right-3 ${at > 86 ? 'opacity-0' : ''}`}>
          after
        </span>
        <input
          type="range"
          aria-label="How much of the old design to show"
          value={Math.round(at)}
          onChange={(e) => {
            cancelAnimationFrame(frame.current)
            setAt(+e.target.value)
          }}
          className="peer sr-only"
        />
        {/* a grey that shows on white and on black, with a square to hold it by */}
        <span
          aria-hidden="true"
          className="absolute inset-y-0 w-px -translate-x-1/2 bg-[#8a8c90] peer-focus-visible:[&>span]:outline-3"
          style={{ left: `${at}%` }}
        >
          <span className="absolute top-1/2 left-1/2 size-[9px] -translate-1/2 bg-white outline outline-[#8a8c90]" />
        </span>
      </div>
    </Loupe>
  )
}
