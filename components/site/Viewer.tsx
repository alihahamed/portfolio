'use client'

import Image from 'next/image'
import { useEffect, useRef, useState } from 'react'
import { MARKS } from '@/components/site/marks'
import { HIT } from '@/components/site/Section'

// The large view of one piece of work: what's on show, a tray of everything else in the piece, and a few words about it.
// `phone` marks an app: its screenshots are phone-shaped (390 by 844) instead of browser-shaped (16 by 10). `video`
// says there is a scroll-through of it at /work/video/<id>.mp4, which comes before the screenshots. `small` is a website
// at phone size: its screenshots there, with a recording of its own at /work/video/<id>-phone.mp4.
export type Piece = {
  client: string
  part: string
  phone?: boolean
  video?: boolean
  small?: string[]
  stack?: string
  shots: string[]
}
// Which piece, which item in it (the recording, if any, is the first), and whether the dialog is open. It stays on its
// piece after closing, so there is still something to fade out.
// `small` is whether a website is being looked at in its phone size.
export type Picked<Id> = { id: Id; n: number; open: boolean; small: boolean }

// Pictures fetched and unpacked before they're asked for, and held on to, so showing one is instant. A plate fetches its first
// one as the pointer gets to it (Work.tsx); once open, the ones either side come next, and then the rest.
const held = new Map<string, HTMLImageElement>()
export const fetchAhead = (names: string[]) => {
  for (const name of names) {
    if (held.has(name)) continue
    const img = new window.Image()
    img.src = `/work/${name}.webp`
    img.decode().catch(() => held.delete(name)) // a failed one can be tried again
    held.set(name, img)
  }
}

const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches

const PLAY = 'M4 2l10 6-10 6z'
const PAUSE = 'M3 2h3.5v12H3zM9.5 2H13v12H9.5z'
function Glyph({ d }: { d: string }) {
  return (
    <svg viewBox="0 0 16 16" aria-hidden="true" className="size-2 fill-current">
      <path d={d} />
    </svg>
  )
}

// A screen recording, playing silently round and round. It is only in the page while it's the thing on show, and it lets
// go of its file as it leaves, so nothing goes on downloading behind a still or a closed dialog. If the file won't load,
// the poster stands in and says so.
function Recording({ src, poster, label, phone }: { src: string; poster: string; label: string; phone: boolean }) {
  const video = useRef<HTMLVideoElement>(null)
  const [playing, setPlaying] = useState(false)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    const v = video.current!
    // set here as well as on the element: a browser only lets a video start by itself if it is already muted
    v.muted = true
    v.src = src
    // a refusal leaves it paused on its poster, with the button to start it
    if (!still()) v.play().catch(() => {})
    return () => {
      v.pause()
      v.removeAttribute('src')
      v.load()
    }
  }, [src])

  const corner =
    'absolute right-2 bottom-2 flex h-8 items-center gap-2 bg-bg px-2 text-label text-muted ring-1 ring-line'
  return (
    <div className="relative">
      <video
        ref={video}
        poster={poster}
        muted
        loop
        playsInline
        preload="none"
        aria-label={label}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onError={() => setFailed(true)}
        className={`block w-full ${phone ? 'aspect-[390/844]' : 'aspect-16/10 ring-1 ring-line'}`}
      />
      {failed ? (
        <p role="status" className={corner}>
          recording didn’t load
        </p>
      ) : (
        <button
          type="button"
          aria-label={playing ? 'Pause recording' : 'Play recording'}
          onClick={() => (playing ? video.current?.pause() : video.current?.play().catch(() => {}))}
          className={`${corner} cursor-pointer transition-colors duration-150 hover:text-fg`}
        >
          <Glyph d={playing ? PAUSE : PLAY} />
          {playing ? 'pause' : 'play'}
        </button>
      )}
    </div>
  )
}

export default function Viewer<Id extends string>({
  pieces,
  picked,
  onChange,
}: {
  pieces: Record<Id, Piece>
  picked: Picked<Id>
  onChange: (next: Picked<Id>) => void
}) {
  const dialog = useRef<HTMLDialogElement>(null)
  const tray = useRef<HTMLDivElement>(null)
  const swipe = useRef<number | null>(null) // where a finger came down on the picture
  const { id, n, open } = picked
  const piece = pieces[id]
  const small = picked.small && !!piece.small
  const phone = small || !!piece.phone // the shape of what's on show
  const shots = small ? piece.small! : piece.shots
  const tabs = (Object.keys(pieces) as Id[]).filter((other) => pieces[other].client === piece.client)
  const first = piece.video ? 1 : 0 // where the screenshots start among the items
  const count = shots.length + first
  const onVideo = n < first
  const shot = Math.max(n - first, 0) // under the recording this is the first one, its poster
  const src = `/work/${shots[shot]}.webp`
  const show = (item: number) => onChange({ ...picked, n: (item + count) % count })

  useEffect(() => {
    if (open && !dialog.current!.open) dialog.current!.showModal()
  }, [open])

  useEffect(() => {
    if (!open) return
    const near = [shot, shot + 1, shot - 1].map((i) => shots[(i + shots.length) % shots.length])
    fetchAhead(near)
    const rest = setTimeout(() => fetchAhead(shots), 400)
    return () => clearTimeout(rest)
  }, [open, shot, shots])

  // the thumbnail on show stays in the middle of the tray, and takes the focus along if it was already in there
  useEffect(() => {
    const row = tray.current!
    const current = row.querySelector<HTMLElement>('[aria-current=true]')
    if (!open || !current) return
    if (row.contains(document.activeElement)) current.focus({ preventScroll: true })
    row.scrollTo({
      left: current.offsetLeft - (row.clientWidth - current.offsetWidth) / 2,
      behavior: still() ? 'instant' : 'smooth',
    })
  }, [id, n, open, small])

  // Arrow keys are listened for on the window: stepping off the recording removes its button, and if that had the focus,
  // the dialog would never hear the next key.
  useEffect(() => {
    if (!open) return
    const key = (e: KeyboardEvent) => {
      const by = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0
      if (!by || e.altKey || e.ctrlKey || e.metaKey) return
      e.preventDefault()
      show(n + by)
    }
    addEventListener('keydown', key)
    return () => removeEventListener('keydown', key)
  })

  // The browser's own dialog, so Escape closes it and focus goes back where it was. A website is as wide as the screen
  // allows (up to 1216px, leaving 72px each side for the arrows) without its picture, tray and words growing taller than
  // the window. A phone screen is sized the same way, inside a dialog wide enough for the words under it. On a narrow
  // screen there's no room beside a website, so it has no arrows there: they'd cover it, and the tray does their job.
  return (
    <dialog
      ref={dialog}
      aria-label={`${piece.client} ${piece.part}`}
      style={{ '--top': piece.small ? '3rem' : '0rem' } as React.CSSProperties} // the room the switch takes
      onClose={() => onChange({ ...picked, open: false })}
      onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}
      className={`m-auto overflow-visible ${
        phone
          ? 'w-[min(94vw,24rem)]'
          : 'w-[min(94vw,76rem,calc((100dvh-11rem-var(--top))*1.6))] sm:w-[min(calc(100vw-9rem),76rem,calc((100dvh-11rem-var(--top))*1.6))]'
      } bg-transparent text-fg opacity-0 transition-[opacity,scale,display,overlay] transition-discrete duration-200 ease-soft backdrop:bg-bg/95 open:opacity-100 starting:open:scale-[0.97] starting:open:opacity-0`}
    >
      {/* which size of the website, right above it in the middle, so it's the first thing you see */}
      {piece.small && (
        <div role="group" aria-label="Screen size" className="mx-auto mb-3 flex w-max bg-bg p-0.5 ring-1 ring-line">
          {(['desktop', 'phone'] as const).map((size) => {
            const on = (size === 'phone') === small
            return (
              <button
                key={size}
                type="button"
                aria-pressed={on}
                onClick={() => onChange({ ...picked, n: 0, small: size === 'phone' })}
                className="relative flex h-8 cursor-pointer items-center gap-2 px-3 before:absolute before:-inset-y-1.5 before:inset-x-0 text-label text-muted lowercase transition-colors duration-150 hover:text-fg aria-pressed:bg-fg aria-pressed:text-bg"
              >
                <svg
                  viewBox="0 0 16 16"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  aria-hidden="true"
                  className="size-4"
                >
                  <path
                    d={size === 'phone' ? 'M4.500 1.500h7v13h-7zM7 12.500h2' : 'M1.500 2.500h13v9h-13zM5.500 14h5'}
                  />
                </svg>
                {size}
              </button>
            )
          })}
        </div>
      )}
      {/* swiping the picture goes to the next one; up and down is left to the browser, and so are two fingers */}
      <div
        onTouchStart={(e) => (swipe.current = e.touches.length === 1 ? e.touches[0].clientX : null)}
        onTouchEnd={(e) => {
          const by = swipe.current === null ? 0 : e.changedTouches[0].clientX - swipe.current
          swipe.current = null
          if (Math.abs(by) > 48) show(n + (by < 0 ? 1 : -1))
        }}
        onTouchCancel={() => (swipe.current = null)}
        className={`relative touch-pan-y touch-pinch-zoom ${phone ? 'mx-auto w-[min(calc(100vw-9rem),calc((100dvh-14.5rem-var(--top))*0.462+2rem))]' : ''}`}
      >
        {/* A website is shown whole, with a hairline so a white one has an edge. A phone screen is too narrow to stand
            alone, so dots are grown round it: 16px of the same picture stretched to reach, lifted a little so they show
            against a dark page. */}
        <div
          className={phone ? 'fray p-4' : ''}
          style={
            phone
              ? {
                  backgroundImage: `linear-gradient(color-mix(in srgb, var(--fg) 30%, transparent) 0 0), url(${src})`,
                  backgroundSize: '100% 100%',
                }
              : undefined
          }
        >
          {onVideo && open ? (
            <Recording
              key={`${id}-${small}`}
              src={`/work/video/${id}${small ? '-phone' : ''}.mp4`}
              poster={src}
              phone={phone}
              label={`${piece.client} ${piece.part}${small ? ' at phone size' : ''}, scrolling from top to bottom`}
            />
          ) : (
            <Image
              src={src}
              alt={`${piece.client} ${piece.part}${small ? ' at phone size' : ''}, screenshot ${shot + 1}`}
              width={phone ? 780 : 1440}
              height={phone ? 1688 : 900}
              unoptimized
              loading="eager"
              fetchPriority="high"
              decoding="sync"
              className={`block w-full ${phone ? 'aspect-[390/844]' : 'aspect-16/10 ring-1 ring-line'}`}
            />
          )}
        </div>
        {/* the page turned inside out, like the tooltips, so they show against the dimmed page */}
        {[-1, 1].map((by) => (
          <button
            key={by}
            type="button"
            aria-label={by < 0 ? 'Previous' : 'Next'}
            onClick={() => show(n + by)}
            className={`absolute top-1/2 grid size-10 -translate-y-1/2 cursor-pointer place-items-center bg-fg text-bg transition-[scale] duration-150 ease-soft active:scale-[0.97] ${
              by < 0 ? 'left-0 -translate-x-[calc(100%+0.25rem)] sm:-translate-x-[calc(100%+1rem)]' : 'right-0 translate-x-[calc(100%+0.25rem)] sm:translate-x-[calc(100%+1rem)]'
            } ${piece.phone ? '' : 'max-sm:hidden'}`}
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
      {/* The tray: the browser's own sideways scrolling, so it swipes, with its scrollbar hidden. It's centred while it
          fits. The 4px inside it is room for the marks round a thumbnail. */}
      <div
        ref={tray}
        className="relative mt-2 overflow-x-auto overscroll-x-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        <div className="mx-auto flex w-max gap-2 p-1">
          {Array.from({ length: count }, (_, item) => (
            <button
              key={`${id}-${item}`}
              type="button"
              aria-label={item < first ? 'Recording' : `Screenshot ${item - first + 1}`}
              aria-current={item === n}
              onClick={() => show(item)}
              className={`group relative shrink-0 cursor-pointer bg-bg ring-1 ring-line aria-[current=true]:ring-fg ${
                phone ? 'aspect-[390/844] h-16' : 'aspect-16/10 h-12'
              }`}
            >
              {/* the recording opens on the same picture as the first screenshot, so it's a label here and not another of those */}
              {item < first ? (
                <span className="flex size-full items-center justify-center gap-1.5 text-label text-muted lowercase transition-colors duration-150 group-hover:text-fg group-aria-[current=true]:text-fg">
                  <Glyph d={PLAY} />
                  {!phone && 'video'}
                </span>
              ) : (
                <Image
                  src={`/work/${shots[item - first]}.webp`}
                  alt=""
                  fill
                  sizes={phone ? '30px' : '77px'}
                  className="object-cover opacity-45 transition-opacity duration-150 ease-soft group-hover:opacity-100 group-aria-[current=true]:opacity-100"
                />
              )}
            </button>
          ))}
        </div>
      </div>
      {/* three columns, the outer two equal, so the count sits at the true centre whatever is beside it */}
      <div className="mt-3 grid grid-cols-[1fr_auto_1fr] items-center text-label text-muted lowercase">
        <span className="flex items-center gap-2 text-fg">
          {MARKS[piece.client]}
          {piece.client}
        </span>
        <span className="tabular-nums">
          {n + 1} / {count}
        </span>
        <button
          type="button"
          onClick={() => dialog.current?.close()}
          className={`${HIT} relative cursor-pointer justify-self-end lowercase transition-colors duration-150 hover:text-fg`}
        >
          close
        </button>
      </div>
      {/* its own line, since beside an app's narrow screenshots there's no room on the first */}
      <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-label text-muted lowercase">
        {tabs.length > 1 &&
          tabs.map((other) => (
            <button
              key={other}
              type="button"
              aria-pressed={other === id}
              onClick={() => onChange({ ...picked, id: other, n: 0 })}
              className={`${HIT} relative cursor-pointer lowercase underline-offset-4 transition-colors duration-150 hover:text-fg aria-pressed:text-fg aria-pressed:underline`}
            >
              {pieces[other].part}
            </button>
          ))}
        {piece.stack && <span className={phone ? 'w-full' : 'ml-auto'}>built with {piece.stack}</span>}
      </div>
    </dialog>
  )
}
