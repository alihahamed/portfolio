'use client'

import { useEffect, useRef, useState } from 'react'

// The dashboard on the front page: drawn in the site's dots, in the page's own colour, standing on the line at the end of
// the section, with the real one showing through a round piece of the glass it's made of. The glass follows the pointer,
// or goes to where you tap. The first time it's seen the dots come up, and the glass runs along the headline by itself and
// stops on the last of the cards, which is where it goes back to.
//
// The dots are a picture, one pixel a dot: how strong each is, and red for the one thing that's red. It was made from the
// middle of the real screen, enlarged by ZOOM, and [LEFT, TOP] is where that middle starts.
const COLS = 179
const ROWS = 86
const SIZE = { width: COLS * 4, height: ROWS * 4 }
const ZOOM = 1.36
const LEFT = 94.765
const TOP = 4.059
const LENS = 220
const EDGE = 22 // how wide the bent edge of the glass is
const PUSH = 18 // and how much further out things are taken from, right at its rim
const RINGS = 22 // the bend is drawn as this many circles, one inside the other, each a little less shrunk
const LOW = SIZE.height - LENS / 2 // as far down as its middle goes, so it stands on the line and never hangs over it
const HOME = { x: 504, y: LOW }
const NARROW = { x: 210, y: LOW } // on a phone, where that's out of sight: the first card
const START = { x: 96, y: 160 }
const COMES = 900 // ms the dots take to come up
const RUNS = 2600 // and the glass to get to its place
const LINGER = 260 // ms it waits before going back, so slipping over the edge for a moment doesn't turn it round
const smooth = (p: number) => p * p * p * (p * (p * 6 - 15) + 10) // starts and stops without a jolt
const scatter = (x: number, y: number) => (52.9829189 * ((0.06711056 * x + 0.00583715 * y) % 1)) % 1

export default function Dotted() {
  const strip = useRef<HTMLDivElement>(null)
  const dots = useRef<HTMLCanvasElement>(null)
  const lens = useRef<HTMLDivElement>(null)
  const glass = useRef<HTMLCanvasElement>(null)
  const go = useRef<(x: number, y: number, follow?: boolean) => void>(() => {})
  const leave = useRef(() => {})
  const home = useRef(HOME) // where the glass goes back to
  const [shown, setShown] = useState(false) // the glass

  useEffect(() => {
    const canvas = dots.current!
    const pen = canvas.getContext('2d', { willReadFrequently: true })!
    const page = document.documentElement
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches
    let art: Uint8ClampedArray | null = null
    let began = Infinity
    let raf = 0
    const at = { ...START }
    let to: { x: number; y: number } | null = null // where the glass has been sent, once someone has sent it
    let following = false
    // When it's sent somewhere it sets off from where it is, at the speed it already has, and is handed over bit by bit to
    // where it's going; so by the time it gets to a pointer that's still moving it's moving with it, and stays right on it.
    let trip = { x: 0, y: 0, vx: 0, vy: 0, at: 0, takes: 0 }
    const speed = { x: 0, y: 0 } // px a ms
    const COAST = 90 // ms it takes to lose the speed it had
    let leaving = 0
    let last = 0

    // the real screen, drawn once at the size it's shown, so moving the glass is only copying from it
    const sharp = Math.min(3, Math.max(1, devicePixelRatio))
    const lensPen = glass.current!.getContext('2d')!
    glass.current!.width = glass.current!.height = LENS * sharp
    let screen: ImageBitmap | null = null
    let gone = false

    const place = () => {
      const half = LENS / 2
      lens.current!.style.transform = `translate3d(${at.x - half}px, ${at.y - half}px, 0)`
      lensPen.setTransform(sharp, 0, 0, sharp, half * sharp, half * sharp)
      lensPen.fillStyle = '#000'
      lensPen.fillRect(-half, -half, LENS, LENS)
      if (!screen) return
      for (let n = 0; n < RINGS; n++) {
        const rim = half - (n * EDGE) / RINGS
        const inner = n === RINGS - 1
        const middle = rim - EDGE / RINGS / 2
        const k = inner ? 1 : middle / (middle + PUSH * (1 - (half - middle) / EDGE) ** 2)
        lensPen.save()
        lensPen.beginPath()
        lensPen.arc(0, 0, rim, 0, 7)
        lensPen.clip()
        const reach = rim / k // how much of the screen this circle shows, each way from its middle
        lensPen.drawImage(
          screen,
          (at.x + LEFT * ZOOM - reach) * sharp,
          (at.y + TOP * ZOOM - reach) * sharp,
          reach * 2 * sharp,
          reach * 2 * sharp,
          -rim,
          -rim,
          rim * 2,
          rim * 2,
        )
        lensPen.restore()
      }
    }
    const draw = (p: number) => {
      if (!art) return
      const ink = page.dataset.theme === 'night' ? [237, 237, 236] : [20, 20, 19]
      const image = pen.createImageData(COLS, ROWS)
      for (let i = 0; i < COLS * ROWS; i++) {
        const [x, y] = [i % COLS, Math.floor(i / COLS)]
        // they come up from left to right, a few at a time
        const here = Math.min(1, Math.max(0, (p * 1.9 - (x / COLS) * 0.6 - scatter(x, y) * 0.3) * 3))
        const red = art[i * 4 + 1] < 200
        for (let c = 0; c < 3; c++) image.data[i * 4 + c] = red ? art[i * 4 + c] : ink[c]
        image.data[i * 4 + 3] = art[i * 4 + 3] * here
      }
      pen.putImageData(image, 0, 0)
    }
    const step = (now: number) => {
      const was = { ...at }
      const age = now - began
      if (age < COMES + 100) draw(age / COMES)
      let busy = age < COMES + 100
      if (to) {
        const since = now - trip.at
        const p = trip.takes ? Math.min(1, Math.max(0, since / trip.takes)) : 1
        const share = smooth(p)
        const coast = COAST * (1 - Math.exp(-Math.max(0, since) / COAST))
        at.x = (trip.x + trip.vx * coast) * (1 - share) + to.x * share
        at.y = (trip.y + trip.vy * coast) * (1 - share) + to.y * share
        if (p < 1) busy = true
      } else {
        const p = Math.min(1, Math.max(0, (age - COMES * 0.7) / RUNS))
        const eased = p < 0.5 ? 4 * p ** 3 : 1 - (2 - 2 * p) ** 3 / 2
        at.x = START.x + (home.current.x - START.x) * eased
        at.y = START.y + (home.current.y - START.y) * eased ** 3 // along the headline first, then down
        if (p < 1) busy = true
      }
      if (now > last) {
        speed.x = (at.x - was.x) / (now - last)
        speed.y = (at.y - was.y) / (now - last)
      }
      last = now
      place()
      raf = busy ? requestAnimationFrame(step) : 0
    }
    const wake = () => {
      if (raf) return
      last = performance.now()
      speed.x = speed.y = 0 // it was standing still
      raf = requestAnimationFrame(step)
    }
    const send = (x: number, y: number, follow: boolean) => {
      wake()
      if (!follow || !following) {
        const far = Math.hypot(x - at.x, y - at.y)
        const takes = still ? 0 : follow ? Math.min(520, 300 + far * 0.45) : 760
        trip = { ...at, vx: speed.x, vy: speed.y, at: last, takes }
      }
      following = follow
      to = { x, y }
    }
    go.current = (x, y, follow = false) => {
      clearTimeout(leaving)
      send(Math.min(SIZE.width - 40, Math.max(40, x)), Math.min(LOW, Math.max(40, y)), follow)
    }
    leave.current = () => {
      clearTimeout(leaving)
      following = false // if it comes back in, it'll be somewhere else
      leaving = window.setTimeout(() => send(home.current.x, home.current.y, false), LINGER)
    }
    place()

    const picture = new Image()
    picture.onload = () => {
      const small = new OffscreenCanvas(COLS, ROWS).getContext('2d')!
      small.drawImage(picture, 0, 0)
      art = small.getImageData(0, 0, COLS, ROWS).data
      if (still || began + COMES < performance.now()) draw(1)
    }
    picture.src = '/work/stafford/home-dots.png'

    // unpacked and shrunk out of the way of everything that's moving
    const wide = Math.round(SIZE.width * ZOOM * sharp)
    const load = async () => {
      const file = await fetch(`/work/stafford/new-home${sharp > 1.5 ? '-3x' : ''}.webp`)
      const bitmap = await createImageBitmap(await file.blob(), {
        resizeWidth: wide,
        resizeHeight: (wide * 10) / 16,
        resizeQuality: 'high',
      })
      if (gone) return
      screen = bitmap
      place()
    }
    const watch = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        watch.disconnect()
        if (entry.target.clientWidth < 600) home.current = NARROW
        if (still) Object.assign(at, home.current)
        place()
        load() // the glass comes with its picture; without one it's just dark
          .catch(() => {})
          .finally(() => gone || setShown(true))
        began = performance.now() + 150
        if (!still) wake()
      },
      { threshold: 0.5 },
    )
    watch.observe(strip.current!)
    const themes = new MutationObserver(() => draw(began === Infinity ? 0 : 1))
    themes.observe(page, { attributeFilter: ['data-theme'] })
    return () => {
      picture.onload = null
      gone = true
      clearTimeout(leaving)
      cancelAnimationFrame(raf)
      watch.disconnect()
      themes.disconnect()
    }
  }, [])

  const point = (e: React.MouseEvent, follow: boolean) => {
    const box = dots.current!.getBoundingClientRect()
    go.current(e.clientX - box.left, e.clientY - box.top, follow)
  }
  return (
    <div
      ref={strip}
      role="img"
      aria-label="the dashboard’s home screen: 24 tasks are overdue across the team"
      onPointerMove={(e) => e.pointerType === 'mouse' && point(e, true)}
      onPointerLeave={(e) => e.pointerType === 'mouse' && leave.current()}
      onClick={(e) => !matchMedia('(hover: hover)').matches && point(e, false)}
      className="overflow-x-auto overflow-y-hidden [scrollbar-width:none] sm:overflow-visible [&::-webkit-scrollbar]:hidden"
    >
      <div className="relative" style={SIZE}>
        <canvas ref={dots} width={COLS} height={ROWS} className="dots absolute inset-0" style={SIZE} />
        <div
          ref={lens}
          className={`pointer-events-none absolute top-0 left-0 z-20 overflow-hidden rounded-full bg-black shadow-[0_12px_28px_-8px_rgb(0_0_0/0.45),0_2px_6px_rgb(0_0_0/0.2)] will-change-transform transition-[opacity,scale] duration-500 ease-soft motion-reduce:transition-none ${shown ? '' : 'scale-75 opacity-0'}`}
          style={{ width: LENS, height: LENS }}
        >
          <canvas ref={glass} className="absolute inset-0 size-full" />
          {/* light on the rim: strong at the top left, a little coming back at the bottom right */}
          <span className="absolute inset-0 rounded-full shadow-[inset_0_0_0_1px_rgb(255_255_255/0.35),inset_3px_4px_8px_-2px_rgb(255_255_255/0.6),inset_-3px_-4px_10px_-3px_rgb(255_255_255/0.35)]" />
        </div>
      </div>
    </div>
  )
}
