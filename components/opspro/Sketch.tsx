'use client'

import { useEffect, useRef, useState } from 'react'
import { tall } from '@/components/opspro/Frame'

// The pen drawings of the three OpsPro home screens. They're drawn 402 wide like the screens, with a little room around
// them for the hand to wander.
export const SHEET = 402 + 18

const HEADER =
  'M34 74a10 10 0 1 0 .1 0M50 74a10 10 0 1 0 .1 0M78 86H172M360 64a20 20 0 1 0 .1 0M360 76a6 6 0 1 0 .1 0M349 97C351 87 370 87 372 97'
const NOTCH = 'M160 14H242C262 14 262 44 242 44H160C140 44 140 14 160 14'
const NAV =
  'M52 784H350C394 784 394 848 350 848H52C8 848 8 784 52 784M74 822V806L87 796L100 806V822ZM188 800H214V822H188ZM188 808H214M302 820C306 812 304 798 315 798C326 798 324 812 328 820Z'
// each drawing: its lines, in the order they're drawn, and its big number
const DRAWINGS = {
  signal: {
    lines: [
      'M38 122H140C158 122 158 156 140 156H38C20 156 20 122 38 122M38 139a5 5 0 1 0 .1 0',
      'M26 322H374V366H26ZM61 322V366M96 322V366M131 322V366M166 322V366M200 322V366M235 322V366M270 322V366M305 322V366M340 322V366',
      'M30 364L58 326M40 366L61 338M64 364L93 326M75 366L96 338M99 364L112 346',
      'M26 300H190M26 392H62M340 392H374M26 440H150M26 466H210',
      'M250 520L390 380M210 530L396 344M300 530L396 434M20 520L60 480M110 540L160 490',
      'M0 560C0 530 14 526 34 526H368C388 526 402 530 402 560',
      'M48 548H170C194 548 194 604 170 604H48C24 604 24 548 48 548M230 548H354C378 548 378 604 354 604H230C206 604 206 548 230 548M72 576H146M254 576H330M90 628H312',
      'M24 664H190M46 706a19 19 0 1 0 .1 0M98 706a19 19 0 1 0 .1 0M150 706a19 19 0 1 0 .1 0M202 706a19 19 0 1 0 .1 0M254 706a19 19 0 1 0 .1 0M306 706a19 19 0 1 0 .1 0M358 706a19 19 0 1 0 .1 0',
      NAV,
    ],
    text: { x: 26, y: 270, size: 122 },
  },
  map: {
    lines: [
      'M0 200L402 60M0 380L402 210M60 60L190 430M250 40L372 400',
      'M196 150a112 112 0 1 0 .1 0',
      'M196 235C168 235 164 268 196 300C228 268 224 235 196 235M196 252a8 8 0 1 0 .1 0',
      'M0 462C0 432 14 430 34 430H368C388 430 402 432 402 462M180 446H222',
      'M24 474H110M300 474H376M24 566H240',
      'M42 592H172C196 592 196 646 172 646H42C18 646 18 592 42 592M232 592H360C384 592 384 646 360 646H232C208 646 208 592 232 592M66 619H148M254 619H338',
      'M100 674H300M22 706H380M24 734H290',
      NAV,
    ],
    text: { x: 22, y: 546, size: 72 },
  },
  'sun path': {
    lines: [
      'M24 404C28 90 374 90 378 404',
      'M8 404H394',
      'M76 226a20 20 0 1 0 .1 0M76 214V200M108 246H122M44 246H30M99 223L109 213M53 223L43 213M99 269L108 279',
      'M250 120C254 100 284 100 288 116C306 112 310 134 294 136H246C230 136 232 118 250 120',
      'M148 378H254M20 428H70M330 428H382',
      'M0 492C0 460 14 456 34 456H368C388 456 402 460 402 492M24 492H140M24 520H200',
      'M48 552H170C194 552 194 608 170 608H48C24 608 24 552 48 552M230 552H354C378 552 378 608 354 608H230C206 608 206 552 230 552M72 580H146M254 580H330M90 632H312',
      'M24 668H190M32 730a14 16 0 0 1 28 0M84 730a14 16 0 0 1 28 0M136 730a14 16 0 0 1 28 0M188 730a14 16 0 0 1 28 0M240 730a14 16 0 0 1 28 0M292 730a14 16 0 0 1 28 0M344 730a14 16 0 0 1 28 0',
      NAV,
    ],
    text: { x: 112, y: 336, size: 88 },
  },
}
export type Name = keyof typeof DRAWINGS

export function Drawing({ name, height, seen, says }: { name: Name; height: number; seen: boolean; says: string }) {
  const { lines, text } = DRAWINGS[name]
  return (
    <svg
      viewBox={`-9 -9 ${SHEET} ${height}`}
      fill="none"
      stroke="currentColor"
      strokeWidth="2.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="absolute inset-0 size-full text-ink"
    >
      {/* no hand draws a straight line */}
      <filter id={`hand-${name.length}`} x="-5%" y="-5%" width="110%" height="110%">
        <feTurbulence type="fractalNoise" baseFrequency="0.012" numOctaves="2" seed={name.length} />
        <feDisplacementMap in="SourceGraphic" scale="11" />
        {/* which leaves the edges ragged, so soften them and sharpen them again */}
        <feGaussianBlur stdDeviation="1" />
        <feComponentTransfer>
          <feFuncA type="linear" slope="2.6" intercept="-0.55" />
        </feComponentTransfer>
      </filter>
      <g filter={`url(#hand-${name.length})`}>
        {[
          `M64 3H338C380 3 399 20 399 64V${height - 82}C399 ${height - 38} 380 ${height - 21} 338 ${height - 21}H64C22 ${height - 21} 3 ${height - 38} 3 ${height - 82}V64C3 20 22 3 64 3`,
          `${NOTCH}${HEADER}`,
          ...lines,
        ].map((d, n) => (
          <path
            key={d}
            d={d}
            pathLength={1}
            strokeDasharray="1 1.1"
            className={`transition-[stroke-dashoffset,opacity] duration-500 ease-out motion-reduce:transition-none ${seen ? '' : 'opacity-0 [stroke-dashoffset:1]'}`}
            style={{ transitionDelay: `${n * 170}ms` }}
          />
        ))}
        <text
          x={text.x}
          y={text.y}
          stroke="none"
          fill="currentColor"
          className={`font-hand transition-opacity delay-700 duration-300 ${seen ? '' : 'opacity-0'}`}
          style={{ fontSize: text.size }}
        >
          {says}
        </text>
      </g>
    </svg>
  )
}

const ROW: { name: Name; width: number; height: number }[] = [
  { name: 'signal', width: 212, height: 276 },
  { name: 'map', width: 248, height: 344 },
  { name: 'sun path', width: 212, height: 276 },
]

// The three of them on the front page, standing on the line at the end of their section, drawn the first time they're seen.
export default function Sketches() {
  const [seen, setSeen] = useState(false)
  const row = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const strip = row.current!
    strip.scrollLeft = (strip.scrollWidth - strip.clientWidth) / 2 // where they don't all fit, start on the map
    const watch = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        watch.disconnect()
        setSeen(true)
      },
      { threshold: 0.4 },
    )
    watch.observe(strip)
    return () => watch.disconnect()
  }, [])
  return (
    <div
      ref={row}
      role="img"
      aria-label="pen sketches of the three home screens: signal, map and sun path"
      className="flex snap-x items-end gap-4 overflow-x-auto max-sm:-mx-4 max-sm:px-4 overflow-y-hidden [scrollbar-width:none] sm:justify-between sm:gap-0 [&::-webkit-scrollbar]:hidden"
    >
      {ROW.map(({ name, width, height }) => (
        <div key={name} className="relative shrink-0 snap-center overflow-hidden" style={{ width, height }}>
          <div className="relative" style={{ height: tall(width) }}>
            <Drawing name={name} height={(tall(width) / width) * SHEET} seen={seen} says="2h 23m" />
          </div>
        </div>
      ))}
    </div>
  )
}
