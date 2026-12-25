'use client'

import { useRef, useState } from 'react'
import Bend from '@/components/stafford/Bend'

// A magnifying glass over a picture, for reading its small print: it follows the pointer, and it's made of the glass the
// page is about, so things bend round its edge. `big` is the same picture again from the largest files, which aren't
// loaded until the pointer is first over it. It gets out of the way while something's being dragged.
const SIZE = 260
const ZOOM = 2
const SPARE = 40 // drawn past its edge, for the edge to bend in

export default function Loupe({ id, big, children }: { id: string; big: React.ReactNode; children: React.ReactNode }) {
  const lens = useRef<HTMLDivElement>(null)
  const [on, setOn] = useState(false)
  const [met, setMet] = useState(false)
  return (
    <div
      className="relative"
      onPointerMove={(e) => {
        if (e.pointerType !== 'mouse') return
        const box = e.currentTarget.getBoundingClientRect()
        const [x, y] = [e.clientX - box.left, e.clientY - box.top]
        const style = lens.current!.style
        style.setProperty('--x', `${x}px`)
        style.setProperty('--y', `${y}px`)
        style.setProperty('--w', `${box.width}px`)
        style.setProperty('--h', `${box.height}px`)
        setMet(true)
        setOn(!e.buttons && x >= 0 && y >= 0 && x <= box.width && y <= box.height)
      }}
      onPointerLeave={() => setOn(false)}
      onPointerDown={() => setOn(false)}
    >
      {children}
      <div
        ref={lens}
        aria-hidden="true"
        className={`pointer-events-none absolute z-20 -translate-1/2 overflow-hidden rounded-full bg-black shadow-[0_16px_40px_-8px_rgb(0_0_0/0.55),0_2px_8px_rgb(0_0_0/0.3)] transition-[opacity,scale] duration-200 ease-soft ${on ? '' : 'scale-75 opacity-0'}`}
        style={{ left: 'var(--x)', top: 'var(--y)', width: SIZE, height: SIZE }}
      >
        {met && (
          <>
            <Bend id={id} size={[SIZE, SIZE]} radius={SIZE / 2} band={36} by={72} spare={SPARE} />
            <div className="absolute overflow-hidden" style={{ inset: -SPARE, filter: `url(#${id})` }}>
              <div
                className="absolute top-0 left-0 origin-top-left"
                style={{
                  width: 'var(--w)',
                  height: 'var(--h)',
                  transform: `translate(calc(${SIZE / 2 + SPARE}px - var(--x) * ${ZOOM}), calc(${SIZE / 2 + SPARE}px - var(--y) * ${ZOOM})) scale(${ZOOM})`,
                }}
              >
                {big}
              </div>
            </div>
          </>
        )}
        {/* light on the rim: strong at the top left, a little coming back at the bottom right */}
        <span className="absolute inset-0 rounded-full shadow-[inset_0_0_0_1px_rgb(255_255_255/0.35),inset_3px_4px_8px_-2px_rgb(255_255_255/0.6),inset_-3px_-4px_10px_-3px_rgb(255_255_255/0.35),inset_0_0_24px_rgb(0_0_0/0.25)]" />
      </div>
    </div>
  )
}
