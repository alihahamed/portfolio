'use client'

import { useEffect, useRef, useState } from 'react'
import { Halves } from '@/components/stafford/Wipe'

// The front page's quieter version of the before and after: it's simply the new dashboard, and the old one is wiped in
// from the left as far as the pointer, and out again when that leaves. The first time it's seen it starts as the old one
// and turns into the new.
export default function Peek({ screen, className = '' }: { screen: string; className?: string }) {
  const box = useRef<HTMLDivElement>(null)
  const frame = useRef(0)
  const place = useRef(100) // where the line is
  const [at, setAt] = useState(100)

  // the line goes after the pointer rather than being stuck to it; `pull` is how much of the way it goes in a frame
  const go = (to: number, pull = 0.16) => {
    cancelAnimationFrame(frame.current)
    const step = () => {
      const left = to - place.current
      place.current =
        Math.abs(left) < 0.1 || matchMedia('(prefers-reduced-motion: reduce)').matches
          ? to
          : place.current + left * pull
      setAt(place.current)
      if (place.current !== to) frame.current = requestAnimationFrame(step)
    }
    step()
  }

  useEffect(() => {
    const seen = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        seen.disconnect()
        go(0, 0.045)
      },
      { threshold: 0.6 },
    )
    seen.observe(box.current!)
    return () => {
      seen.disconnect()
      cancelAnimationFrame(frame.current)
    }
  }, [])

  const follow = (e: React.PointerEvent) => {
    const { left, width } = e.currentTarget.getBoundingClientRect()
    go(Math.min(100, Math.max(0, ((e.clientX - left) / width) * 100)))
  }
  return (
    <div
      ref={box}
      onPointerDown={follow}
      onPointerMove={follow}
      onPointerLeave={() => go(0, 0.1)}
      className={`relative aspect-16/10 touch-pan-y overflow-hidden select-none ${className}`}
    >
      <Halves screen={screen} at={at} />
      <input
        type="range"
        aria-label="How much of the old design to show"
        value={Math.round(at)}
        onChange={(e) => go(+e.target.value, 1)}
        className="peer sr-only"
      />
      <span
        aria-hidden="true"
        className="absolute inset-y-0 w-px -translate-x-1/2 bg-[#8a8c90]"
        style={{ left: `${at}%`, opacity: Math.min(1, at / 4) }}
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 inset-ring-2 inset-ring-white opacity-0 peer-focus-visible:opacity-100"
      />
    </div>
  )
}
