'use client'

import { useEffect, useRef, useState } from 'react'
import Pick from '@/components/site/Pick'
import Bend from '@/components/stafford/Bend'
import Shot from '@/components/stafford/Shot'

// Why not everything can be glass: a note on a pane of it, to be dragged about over the leads page. Over the dark part
// it's easy to read, and over the table it isn't. The first time it's seen it slides down over the table by itself.
const W = 320
const H = 116
const TABLE = 0.51 // how far down the picture the pale table starts

export default function Glass() {
  const box = useRef<HTMLDivElement>(null)
  const grip = useRef<[number, number] | null>(null)
  const frame = useRef(0)
  const [on, setOn] = useState<'glass' | 'solid'>('glass')
  const [at, setAt] = useState({ x: 0.28, y: 0.38 }) // where its middle is
  const [bends, setBends] = useState(false)

  // it has to stay on the picture
  const put = (x: number, y: number) => {
    const { width, height } = box.current!.getBoundingClientRect()
    const [mx, my] = [Math.min(W / 2 / width, 0.5), H / 2 / height]
    setAt({ x: Math.min(1 - mx, Math.max(mx, x)), y: Math.min(1 - my, Math.max(my, y)) })
  }

  useEffect(() => {
    const watch = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        watch.disconnect()
        setBends('userAgentData' in navigator) // only chrome and its relatives can bend what's behind an element
        if (matchMedia('(prefers-reduced-motion: reduce)').matches) return setAt({ x: 0.5, y: TABLE })
        const began = performance.now() + 700
        const step = (now: number) => {
          const p = Math.min(1, Math.max(0, now - began) / 2200)
          const eased = p < 0.5 ? 2 * p * p : 1 - (2 - 2 * p) ** 2 / 2
          setAt({ x: 0.28 + 0.22 * eased, y: 0.38 + 0.34 * eased })
          if (p < 1) frame.current = requestAnimationFrame(step)
        }
        frame.current = requestAnimationFrame(step)
      },
      { threshold: 0.6 },
    )
    watch.observe(box.current!)
    return () => {
      watch.disconnect()
      cancelAnimationFrame(frame.current)
    }
  }, [])

  const over = Math.min(1, Math.max(0, (at.y + 0.12 - TABLE) / 0.24)) // how much of it is on the table
  const says =
    on === 'solid'
      ? 'boring. you can read it anywhere though.'
      : over < 0.15
        ? 'easy.'
        : over < 0.75
          ? 'it’s getting worse.'
          : 'good luck.'
  const glass = on === 'glass'
  return (
    <div>
      <div className="flex items-center gap-4 px-4 pb-6 sm:px-6">
        <Pick label="What the note is on" names={['glass', 'solid']} on={on} onPick={setOn} />
        <p aria-live="polite" className="text-small text-pretty text-muted">
          {says}
        </p>
      </div>
      <div ref={box} className="relative h-[420px] overflow-hidden sm:h-[480px]">
        <div className="absolute inset-y-0 left-1/2 w-full min-w-[768px] -translate-x-1/2">
          <Shot name="new-leads" />
        </div>
        <Bend id="pane" size={[W, H]} radius={26} band={22} by={46} blur={4} />
        <div
          tabIndex={0}
          role="group"
          aria-label="A note on glass. Drag it, or move it with the arrow keys"
          onPointerDown={(e) => {
            cancelAnimationFrame(frame.current)
            e.currentTarget.setPointerCapture(e.pointerId)
            const { width, height } = box.current!.getBoundingClientRect()
            grip.current = [e.clientX - at.x * width, e.clientY - at.y * height]
          }}
          onPointerMove={(e) => {
            if (!grip.current) return
            const { width, height } = box.current!.getBoundingClientRect()
            put((e.clientX - grip.current[0]) / width, (e.clientY - grip.current[1]) / height)
          }}
          onPointerUp={() => (grip.current = null)}
          onPointerCancel={() => (grip.current = null)}
          onKeyDown={(e) => {
            const by = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]
            if (!by) return
            e.preventDefault()
            cancelAnimationFrame(frame.current)
            put(at.x + by[0] * 0.03, at.y + by[1] * 0.04)
          }}
          className={`absolute -translate-1/2 cursor-grab touch-none rounded-[26px] px-5 py-4 select-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white active:cursor-grabbing ${
            glass
              ? 'text-white shadow-[inset_0_1px_0_rgb(255_255_255/0.5),inset_0_-1px_0_rgb(255_255_255/0.14),inset_0_0_0_1px_rgb(255_255_255/0.14),inset_0_2px_7px_rgb(255_255_255/0.08),0_14px_34px_-10px_rgb(0_0_0/0.45)]'
              : 'bg-[#fcfdfd] text-[#101312] shadow-[0_14px_34px_-10px_rgb(0_0_0/0.5)]'
          }`}
          style={{
            width: `min(${W}px, 94%)`,
            height: H,
            left: `max(${at.x * 100}%, min(50%, ${W / 2 + 8}px))`, // a phone has no room for it to start so far over
            top: `${at.y * 100}%`,
            ...(glass && { backdropFilter: bends ? 'url(#pane)' : 'blur(6px)', WebkitBackdropFilter: 'blur(6px)' }),
          }}
        >
          <p className="text-body font-medium">Priya Yamamoto</p>
          <p className="mt-1 text-small">
            Wants to know if the January intake is still open. Call her after 6, she’s in meetings all day.
          </p>
        </div>
      </div>
    </div>
  )
}
