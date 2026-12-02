'use client'

import Image from 'next/image'
import { useEffect, useRef, useState } from 'react'
import Section, { TIP } from '@/components/site/Section'
import { STACK } from '@/components/site/stack'

// Selected work as an index. Each client is a heading with what they are; under it, on a branch, is each thing built
// for them. One of those rows is open at a time and shows its screenshots as a strip of tiles 208px wide, three and a
// bit of which fit, so the strip scrolls sideways to the fourth. They form out of the sky's dots as the row opens.
// Clicking a tile shows it large, with the others a key press away.
// Each brand's own mark, small. WokeWorks' and ADX's are a square with a shape cut out of it, drawn in the text colour
// with the cut-out in the page's; OurHive's keeps its yellow.
const MARKS: Record<string, React.ReactNode> = {
  wokeworks: (
    <svg viewBox="0 0 100 100" aria-hidden="true" className="size-5 shrink-0">
      <path fill="currentColor" d="M0 0h100v100H0z" />
      <path
        fill="var(--bg)"
        d="M12.5 33.211H22.864L30.05 57.6L27.009 57.669L34.955 33.211H43.523L51.503 57.6L48.463 57.669L56.408 33.211H64.976L72.956 57.6L69.916 57.669L77.136 33.211H87.5L75.892 66.789H67.256L59.448 43.574H62.074L54.128 66.789H45.561L37.995 43.574H40.621L32.675 66.789H24.108L12.5 33.211Z"
      />
    </svg>
  ),
  adx: (
    <svg viewBox="0 0 1000 1000" aria-hidden="true" className="size-4 shrink-0">
      <path fill="currentColor" d="M0 0h1000v1000H0z" />
      <g fill="var(--bg)">
        <path d="M150 441.67h333.33v116.67H150zM258.33 333.33H375v333.33H258.33z" />
        <g transform="rotate(45 691.67 500)">
          <path d="M491.67 441.67h400v116.67h-400zM633.33 300H750v400H633.33z" />
        </g>
      </g>
    </svg>
  ),
  // its own two rings, the near one in the text colour and the far one in its teal
  opspro: (
    <svg viewBox="0 0 100 100" aria-hidden="true" className="size-5 shrink-0">
      <circle cx="64" cy="50" r="23" fill="none" stroke="#00CCBC" strokeWidth="12" />
      <circle cx="36" cy="50" r="23" fill="none" stroke="currentColor" strokeWidth="12" />
    </svg>
  ),
  // its own crest, in colour, like OurHive's mark
  stafford: <Image src="/work/stafford-mark.png" alt="" width={67} height={80} className="h-5 w-auto shrink-0" />,
  // no logo of its own yet, so a square with its initial cut out, in the manner of the other two
  findmyatma: (
    <svg viewBox="0 0 100 100" aria-hidden="true" className="size-5 shrink-0">
      <path fill="currentColor" d="M0 0h100v100H0z" />
      <path
        fill="var(--bg)"
        d="M42 80V48H32V38h10v-6c0-10 6-15 16-15 3 0 6 .4 8 1v10c-1.500-.5-3-.7-5-.7-4 0-6 2-6 6V38h11v10H55v32z"
      />
    </svg>
  ),
  ourhive: (
    <svg viewBox="90 18 1420 1564" aria-hidden="true" className="size-5 shrink-0">
      <path
        fill="#FFC904"
        d="M924 51.6l462.100 266.800A248 248 0 0 1 1510.100 533.200v533.600a248 248 0 0 1-124 214.800L924 1548.400a248 248 0 0 1-248 0L213.900 1281.600A248 248 0 0 1 89.900 1066.800V533.200a248 248 0 0 1 124-214.800L676 51.600a248 248 0 0 1 248 0z"
      />
      <g fill="#222220">
        <circle cx="527.5" cy="588" r="94.3" />
        <circle cx="1027.5" cy="692" r="94.3" />
        <path d="M470.9 747.5H839a39.500 39.500 0 0 1 0 79H477.600a59.500 57 0 0 0 0 114h212.900a25 25 0 0 1 0 50H470.900a148.600 121.500 0 0 1 0-243z" />
        <path d="M1134.400 854.500a143.400 125.500 0 0 1 0 251H1057a25 25 0 0 1 0-50h65.200a57.400 61 0 0 0 0-122H738a39.500 39.500 0 0 1 0-79z" />
      </g>
    </svg>
  ),
}

// `phone` marks an app: its screenshots are phone-shaped (390 by 844) instead of browser-shaped (16 by 10). `stack` is
// what it's built with, as icons (see stack.ts), and `status` is said only when it isn't out yet.
type Part = {
  name: string
  where: string
  link?: string
  phone?: boolean
  stack?: string[]
  status?: string
  shots: string[]
}
const WORK: { name: string; what: string; parts: Part[] }[] = [
  {
    name: 'wokeworks',
    what: 'a marketing studio that runs ads and builds ai agents',
    parts: [
      {
        name: 'site',
        where: 'wokeworks.ai',
        link: 'https://wokeworks.ai',
        stack: ['next.js', 'typescript', 'tailwind', 'gsap'],
        shots: ['wokeworks-1', 'wokeworks-2', 'wokeworks-3', 'wokeworks-4'],
      },
      {
        name: 'adx',
        where: 'its ad platform',
        link: 'https://adx.wokeworks.ai',
        status: 'launching soon',
        shots: ['adx-1', 'adx-2', 'adx-3', 'adx-4'],
      },
    ],
  },
  // WokeWorks clients, each listed on its own with the credit in its line; no links to their work
  {
    name: 'opspro',
    what: 'attendance, rosters and pay for shift teams in the uae · built at wokeworks',
    parts: [
      // the hero's live map, the weekly roster, the selfie check and the month-end report
      {
        name: 'website',
        where: 'opspro.ae',
        stack: ['next.js', 'typescript', 'gsap'],
        shots: ['opspro-1', 'opspro-2', 'opspro-3', 'opspro-4'],
      },
      // welcome, then home on shift, on a break and done, the week and notifications
      {
        name: 'picker app',
        where: 'for the people on shift',
        phone: true,
        stack: ['expo', 'react', 'typescript'],
        shots: ['opspro-app-1', 'opspro-app-2', 'opspro-app-3', 'opspro-app-4', 'opspro-app-5', 'opspro-app-6'],
      },
    ],
  },
  {
    name: 'stafford',
    what: 'a lead desk that brings dormant mba enquiries back to life · built at wokeworks',
    parts: [
      // the morning view, the inbox of people nobody has answered, the assistant open beside it, and a lead's whatsapp
      // thread (all demo data)
      {
        name: 'sales os',
        where: 'for its sales reps',
        stack: ['next.js', 'typescript', 'tailwind'],
        shots: ['stafford-1', 'stafford-2', 'stafford-3', 'stafford-4'],
      },
    ],
  },
  {
    name: 'ourhive',
    what: 'a community app for schools, teams and neighbourhoods',
    parts: [
      {
        name: 'website',
        where: 'ourhive.ai',
        link: 'https://ourhive.ai',
        stack: ['eleventy', 'tailwind', 'gsap'],
        shots: ['ourhive-1', 'ourhive-2', 'ourhive-3', 'ourhive-4'],
      },
      // the welcome screen, then home, a group's chat, the assistant and the map
      {
        name: 'app',
        where: 'ios and android',
        phone: true,
        status: 'in testflight',
        stack: ['react', 'typescript', 'capacitor', 'supabase'],
        shots: ['ourhive-app-5', 'ourhive-app-1', 'ourhive-app-2', 'ourhive-app-3', 'ourhive-app-4'],
      },
    ],
  },
]
WORK.push({
  name: 'findmyatma',
  what: 'a matchmaking app built around numerology and personality',
  parts: [
    {
      name: 'app',
      where: 'ios and android',
      phone: true,
      status: 'in development',
      stack: ['expo', 'react', 'typescript'],
      shots: ['findmyatma-1', 'findmyatma-2', 'findmyatma-3', 'findmyatma-4', 'findmyatma-5', 'findmyatma-6'],
    },
  ],
})
// A strip of screenshots fades out at whichever end has more to scroll to, over its last 40px, so the one peeking in
// trails off instead of being cut off; once you've scrolled to an end, that end is sharp.
// ponytail: worked out on open and on scroll, not on resize; a resize settles at the next scroll.
const fade = (strip: HTMLElement | null) => {
  if (!strip) return
  const before = strip.scrollLeft > 2
  const after = strip.scrollLeft + strip.clientWidth < strip.scrollWidth - 2
  const mask = `linear-gradient(to right, ${before ? 'transparent, #000 40px' : '#000'}, ${after ? '#000 calc(100% - 40px), transparent' : '#000'})`
  strip.style.maskImage = mask
  strip.style.webkitMaskImage = mask
}

const PARTS = WORK.flatMap((client) => client.parts.map((part) => ({ ...part, client: client.name })))

// One screenshot in a strip. When its row opens it is drawn small, one pixel per dot, on a veil over itself, and the
// veil fades to leave the real picture.
function Tile({
  file,
  label,
  open,
  phone,
  onPick,
}: {
  file: string
  label: string
  open: boolean
  phone?: boolean
  onPick: () => void
}) {
  const picture = useRef<HTMLImageElement>(null)
  const veil = useRef<HTMLSpanElement>(null)
  const dots = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const img = picture.current
    const canvas = dots.current
    if (!open || !img || !canvas || !veil.current || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const arrive = () => {
      const cols = Math.ceil(img.clientWidth / 4)
      const rows = Math.ceil(img.clientHeight / 4)
      if (!cols || !rows) return
      canvas.width = cols
      canvas.height = rows
      canvas.style.width = `${cols * 4}px`
      canvas.style.height = `${rows * 4}px`
      canvas.getContext('2d')!.drawImage(img, 0, 0, cols, rows)
      // held as dots for a moment, then gone, quickly and easing out
      veil.current?.animate([{ opacity: 1 }, { opacity: 1, offset: 0.35 }, { opacity: 0 }], {
        duration: 420,
        easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
      })
    }
    if (img.complete) arrive()
    else img.addEventListener('load', arrive, { once: true })
    return () => img.removeEventListener('load', arrive)
  }, [open])

  return (
    <button
      type="button"
      aria-label={`${label}: view larger`}
      tabIndex={open ? 0 : -1}
      onClick={onPick}
      className={`relative block shrink-0 cursor-zoom-in snap-start overflow-hidden ring-1 ring-line transition-[scale] duration-150 ease-soft active:scale-[0.97] ${phone ? 'w-26' : 'w-52'}`}
    >
      <Image
        ref={picture}
        src={`/work/${file}.webp`}
        alt=""
        width={phone ? 780 : 1440}
        height={phone ? 1688 : 900}
        unoptimized
        className={`block w-full ${phone ? 'aspect-[390/844]' : 'aspect-16/10'}`}
      />
      <span ref={veil} aria-hidden="true" className="pointer-events-none absolute inset-0 bg-bg opacity-0">
        <canvas ref={dots} className="dots" />
      </span>
    </button>
  )
}

export default function Work() {
  const [open, setOpen] = useState(0) // which row of PARTS is open; -1 for none
  const [large, setLarge] = useState<[part: number, shot: number]>([0, 0])
  const viewer = useRef<HTMLDialogElement>(null)
  const seen = PARTS[large[0]]

  const view = (part: number, shot: number) => {
    setLarge([part, shot])
    viewer.current?.showModal()
  }
  const step = (by: number) =>
    setLarge(([part, shot]) => [part, (shot + by + PARTS[part].shots.length) % PARTS[part].shots.length])

  let row = -1
  return (
    <Section id="work" label="Selected work" end="pb-10">
      {WORK.map((client) => (
        <div key={client.name} className="border-t border-line py-4 last-of-type:pb-0">
          <h3 className="flex flex-wrap items-center gap-x-3 text-body">
            <span className="flex items-center gap-2">
              {MARKS[client.name]}
              {client.name}
            </span>
            <span className="text-small text-muted">{client.what}</span>
          </h3>
          {/* the branch: a line down the left that each row hangs off, and stops at the last one */}
          <ul className="mt-2">
            {client.parts.map((part, n) => {
              const mine = ++row
              const isOpen = mine === open
              return (
                <li
                  key={part.name}
                  className={`relative pl-6 before:absolute before:top-0 before:left-0.5 before:w-px before:bg-fg/25 after:absolute after:top-5 after:left-0.5 after:h-px after:w-3 after:bg-fg/25 ${
                    n === client.parts.length - 1 ? 'before:h-5' : 'before:h-full'
                  }`}
                >
                  {/* a square node, like the ones on the frame, sits on the branch beside the open row */}
                  <span
                    aria-hidden="true"
                    className={`absolute top-[18px] left-0 size-[5px] bg-fg transition-opacity duration-150 ${isOpen ? '' : 'opacity-0'}`}
                  />
                  {/* The + sits at the far right of every row, one clean column; "visit" just left of it, over the end of the
                      button since a link can't go inside one. */}
                  <div className="group/row relative flex h-10 items-center">
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      onClick={() => setOpen(isOpen ? -1 : mine)}
                      data-why="every row is 40px tall and the whole row is the button, so it's easy to hit."
                      className={`flex h-full flex-1 cursor-pointer items-center gap-3 text-left transition-colors duration-150 ${
                        isOpen ? 'text-fg' : 'text-muted hover:text-fg'
                      }`}
                    >
                      <span className="flex items-center gap-2 text-body">
                        {MARKS[part.name]}
                        {part.name}
                      </span>
                      {/* where it lives, and if it isn't out yet, that, said in passing as part of the same line (on a
                          phone, where there's no room for where, just the status) */}
                      <span
                        className="text-small text-muted"
                        data-why={
                          part.status
                            ? 'the status sits on the same line as the address, so the row has one less kind of thing in it.'
                            : undefined
                        }
                      >
                        <span className="max-sm:hidden">{part.where}</span>
                        {part.status && (
                          <>
                            <span className="max-sm:hidden"> · </span>
                            {part.status}
                          </>
                        )}
                      </span>
                      {/* what it's built with, each mark naming itself on hover */}
                      {part.stack && (
                        <span
                          data-why="24px from the text before them so they read as their own group, and 8px apart so each one is easy to tell apart."
                          className={`ml-3 flex items-center gap-2 text-muted transition-opacity duration-150 max-sm:hidden ${
                            isOpen ? '' : 'opacity-50 group-hover/row:opacity-100'
                          }`}
                        >
                          <span className="sr-only">built with {part.stack.join(', ')}</span>
                          {part.stack.map((tool) => (
                            <span
                              key={tool}
                              aria-hidden="true"
                              className="group relative grid size-6 place-items-center transition-colors duration-150 hover:text-fg"
                            >
                              <svg viewBox="0 0 24 24" fill="currentColor" className="size-3.5">
                                {/* GSAP's own mark is its mascot, a drawing too fine for 14px, so it's a square with its
                                    initials cut out, in the manner of the TypeScript and Eleventy marks */}
                                {tool === 'gsap' ? (
                                  <>
                                    <rect width="24" height="24" />
                                    <text
                                      x="12"
                                      y="17"
                                      textAnchor="middle"
                                      fontSize="12"
                                      fontWeight="700"
                                      fill="var(--bg)"
                                    >
                                      GS
                                    </text>
                                  </>
                                ) : (
                                  <path d={STACK[tool]} />
                                )}
                              </svg>
                              <span className={TIP}>
                                <span className="mb-1 size-[3px] bg-fg" />
                                <span className="bg-fg px-2 py-1 text-label whitespace-nowrap text-bg lowercase">
                                  {tool}
                                </span>
                              </span>
                            </span>
                          ))}
                        </span>
                      )}
                      <span aria-hidden="true" className="ml-auto w-3 text-center text-body text-muted">
                        {isOpen ? '−' : '+'}
                      </span>
                    </button>
                    {part.link && (
                      <a
                        href={part.link}
                        target="_blank"
                        rel="noreferrer"
                        className="absolute top-0 right-6 flex h-10 items-center text-label whitespace-nowrap text-muted lowercase transition-colors duration-150 hover:text-fg"
                      >
                        visit ↗
                      </a>
                    )}
                  </div>
                  {/* opens by growing from no height to its own, quickly and easing out */}
                  <div
                    className={`grid transition-[grid-template-rows] duration-200 ease-soft ${isOpen ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'}`}
                  >
                    <div className="overflow-hidden">
                      <div
                        ref={fade}
                        onScroll={(e) => fade(e.currentTarget)}
                        className="flex snap-x gap-3 overflow-x-auto p-px pb-3 [scrollbar-width:none]"
                      >
                        {part.shots.map((file, s) => (
                          <Tile
                            key={file}
                            file={file}
                            label={`${client.name} ${part.name}, screenshot ${s + 1}`}
                            open={isOpen}
                            phone={part.phone}
                            onPick={() => view(mine, s)}
                          />
                        ))}
                      </div>
                    </div>
                  </div>
                </li>
              )
            })}
          </ul>
        </div>
      ))}

      {/* The large view: the browser's own dialog, so Escape closes it and focus stays inside. It's as wide as the
          screen allows (up to 1216px) without growing taller than the window, leaving 72px each side for the arrows.
          The picture has no frame; its edges break up into dots (`.fray`). Arrow keys, or the square buttons 16px off
          each side of it, step through the row's shots. On a phone there's no room beside it, so they sit on it. */}
      <dialog
        ref={viewer}
        aria-label={`${seen.client} ${seen.name}`}
        onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}
        onKeyDown={(e) => {
          if (e.key === 'ArrowRight') step(1)
          if (e.key === 'ArrowLeft') step(-1)
        }}
        className={`m-auto overflow-visible ${
          seen.phone
            ? 'w-[min(calc(100vw-9rem),calc(82dvh*0.462+2rem))]'
            : 'w-[min(94vw,76rem,calc(80dvh*1.6))] sm:w-[min(calc(100vw-9rem),76rem,calc(80dvh*1.6))]'
        } bg-transparent text-fg opacity-0 transition-[opacity,scale,display,overlay] transition-discrete duration-200 ease-soft backdrop:bg-bg/90 open:opacity-100 starting:open:scale-[0.97] starting:open:opacity-0`}
      >
        <div className="relative">
          {/* A browser shot gives up its own outer 16px to the dots. A phone screen is too narrow for that, so its dots
              are grown round it instead: 16px of the same picture stretched to reach, lifted a little so they show
              against a dark page. */}
          <div
            className={seen.phone ? 'fray p-4' : ''}
            style={
              seen.phone
                ? {
                    backgroundImage: `linear-gradient(color-mix(in srgb, var(--fg) 30%, transparent) 0 0), url(/work/${seen.shots[large[1]]}.webp)`,
                    backgroundSize: '100% 100%',
                  }
                : undefined
            }
          >
            <Image
              src={`/work/${seen.shots[large[1]]}.webp`}
              alt={`${seen.client} ${seen.name}, screenshot ${large[1] + 1}`}
              width={seen.phone ? 780 : 1440}
              height={seen.phone ? 1688 : 900}
              unoptimized
              className={`block w-full ${seen.phone ? 'aspect-[390/844]' : 'fray aspect-16/10'}`}
            />
          </div>
          {/* the page turned inside out, like the tooltips, so they show against the dimmed page */}
          {[-1, 1].map((by) => (
            <button
              key={by}
              type="button"
              aria-label={by < 0 ? 'Previous screenshot' : 'Next screenshot'}
              onClick={() => step(by)}
              className={`absolute top-1/2 grid size-10 -translate-y-1/2 cursor-pointer place-items-center bg-fg text-bg transition-[scale] duration-150 ease-soft active:scale-[0.97] ${
                by < 0 ? 'left-0 sm:-translate-x-[calc(100%+1rem)]' : 'right-0 sm:translate-x-[calc(100%+1rem)]'
              }`}
            >
              <svg
                viewBox="0 0 16 16"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                aria-hidden="true"
                className={`size-4 ${by < 0 ? 'rotate-180' : ''}`}
              >
                <path d="M2 8h11M9 4l4 4-4 4" />
              </svg>
            </button>
          ))}
        </div>
        {/* three columns, the outer two equal, so the count sits at the true centre whatever is beside it */}
        <div className="mt-4 grid grid-cols-[1fr_auto_1fr] items-center px-4 text-label text-muted lowercase">
          <span className="flex items-center gap-2 text-fg">
            {MARKS[seen.name] ?? MARKS[seen.client]}
            {seen.client} / {seen.name}
          </span>
          <span className="tabular-nums">
            {large[1] + 1} / {seen.shots.length}
          </span>
          <button
            type="button"
            onClick={() => viewer.current?.close()}
            className="cursor-pointer justify-self-end lowercase transition-colors duration-150 hover:text-fg"
          >
            close
          </button>
        </div>
      </dialog>
    </Section>
  )
}
