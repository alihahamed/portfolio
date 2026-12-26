'use client'

import { useEffect, useRef, useState } from 'react'
import { Dots } from '@/components/site/Section'
import { crouch, fallen, flail, leap, reach, standing, STEP, walking, type Look } from '@/components/site/cat-pose'

// Ali's cat, a calico, in the dots, coloured like the vine and the shelf and dimmer at night. She starts asleep on top
// of the activity box, the way cats sleep on whatever you're working on: curled on her side, head on her paws, tail
// round the front, her back rising a dot and falling as she breathes, the odd z drifting up.
// Click her and she wakes and hunts the pointer. Her head follows it wherever it is, turning and tipping to its angle
// with her eyes on it, and she blinks now and then. She goes along the top of the box to get under it, picking up
// speed the further it is, up to a run, and slowing to a creep as she closes in, and if it's behind her, her head comes round first and the rest of her
// a moment after. When it hangs above her she crouches, wiggles and goes straight up after it, reared up with her
// front paws swatting, jumping if it's out of reach. If it goes out past one of the
// frame's pillars she goes to that end of the box and leaps after it, out over the pillar, doesn't make it, and drops
// straight down to land on her back by the foot of the frame, fine. Click her there and she's back asleep up top.
// Left alone for a while, or clicked again, she lies down where she is.
//
// A touch screen has no pointer for her to hunt, so there she's petted instead: tap her and she purrs, a fine tremble,
// with two little hearts drifting up where her z's were; tap her again while she's purring and she rolls onto her back
// for a moment, then curls up and goes back to sleep. She never leaves the box.
// Whether she's fallen, and on which side, is `data-cat` on the page (like `data-theme`), so each copy of her can
// show or hide itself with CSS.

const SLEEP = [
  '.......kkkooo.................',
  '......KKKOOOOO.......K.....O..',
  '....KKKKKOOOOOOOO...KPK...OPO.',
  '...WKKKKOOOOOOOOOWW.KKKWWWOOO.',
  '..WWWKKKOOOOOOOWWwwKKWWWWWOOOO',
  '.WWWWWWOOOOOOWWWWwwWWEEWWWEEWO',
  '.WWWWWWWOOOOWWWWwwWWWWWWPWWWWW',
  '.WWWWWWWWWWWWWWWwwWWWWWWWWWWw.',
  'OWWwwwwwwwwwwwwwwwwWWWWWWWww..',
  'OOKKOOKKOOOOwwwwwwwwwwwwwww...',
]
// By day her cream is deep and warm, and her black a dark brown, so she reads as one cat on the pale page.
// `k` and `o` are the top of her back when she breathes in.
const BREATHE = 'animate-[breathe_3.6s_step-end_infinite] opacity-0 motion-reduce:hidden'
export const FUR: Record<string, string> = {
  W: 'fill-[#dfc59a] [[data-theme=night]_&]:fill-[#a9a397]', // cream
  w: 'fill-[#b8966a] [[data-theme=night]_&]:fill-[#7c776d]', // in shade, and the line between her head and her back
  v: 'fill-[#98774f] [[data-theme=night]_&]:fill-[#615d55]', // her far legs, deeper in shade
  O: 'fill-[#d97a2c] [[data-theme=night]_&]:fill-[#9a6236]', // ginger
  K: 'fill-[#4b3a30] [[data-theme=night]_&]:fill-[#544c48]', // black, lifted at night so it shows on the dark page
  E: 'fill-[#2e2926] [[data-theme=night]_&]:fill-[#1f1b1a]', // her pupils
  I: 'fill-[#bd8f33] [[data-theme=night]_&]:fill-[#8f7238]', // and the amber round them, kept dim so it doesn't glow
  p: 'fill-[#e5a48f] [[data-theme=night]_&]:fill-[#b5857c]', // her blush
  P: 'fill-[#d9807c] [[data-theme=night]_&]:fill-[#9a6462]', // nose and ears
  k: `fill-[#4b3a30] [[data-theme=night]_&]:fill-[#544c48] ${BREATHE}`,
  o: `fill-[#d97a2c] [[data-theme=night]_&]:fill-[#9a6236] ${BREATHE}`,
}

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms))
// How fast she goes depends on how far she has to go. Close in she creeps; a little way off she walks; the further it
// is past that the faster she wants to go, up to a run. She doesn't get there at once: she picks up speed a little at
// a time (about two seconds from a walk to a run), and eases off quicker than that as she closes in.
const CREEP = 0.032 // px per ms, the last stretch
const WALK = 0.06 // an easy walk
const RUN = 0.24 // flat out
const NEAR = 120 // px from where she's headed at which she drops to a creep
const FAR = 520 // and at which she wants to be running
const SPEED_UP = 0.0001 // px per ms, per ms: how quickly she picks up speed
const REACH = 150 // px above the box her paws get to when she rears up
const NAP = 10_000 // ms without the pointer moving before she gives up and lies down
const EASE_OUT = 'cubic-bezier(0.22, 1, 0.36, 1)'
const GRAVITY = 'cubic-bezier(0.55, 0, 1, 0.45)' // slow to start, faster and faster

type Pose = string[]

// Her behaviour, apart from the drawing of her: given the element she is and a way to change her pose, it watches the
// pointer and returns what a click on her does and how to stop. Not a hook: it runs outside React, on its own clock.
function stalk(cat: HTMLButtonElement, setPose: (pose: Pose) => void) {
  // What she's doing, how far along the box she's walked from where she sleeps, which way she faces, and where the
  // pointer is and when it last moved.
  const st = { mode: 'sleep' as 'sleep' | 'hunt' | 'busy', x: 0, right: false, cx: 0, cy: 0, moved: 0, raf: 0 }
  const UP = (): Look => ({ fx: st.right ? 1 : -1, fy: -1, eye: 'up' }) // looking up at what's above her
  const follow = (e: PointerEvent) => {
    if (e.pointerType !== 'mouse') return // a finger isn't something to stalk: it's only there while it's touching
    st.cx = e.clientX
    st.cy = e.clientY
    st.moved = performance.now()
  }
  addEventListener('pointermove', follow)
  const stop = () => {
    removeEventListener('pointermove', follow)
    cancelAnimationFrame(st.raf)
    st.mode = 'sleep'
  }

  const snapped = () => Math.round(st.x / 4) * 4 // she only ever stands on a whole dot

  const nap = () => {
    cancelAnimationFrame(st.raf)
    st.mode = 'sleep'
    setPose(SLEEP)
  }

  // Up at the pointer and back down, then on with the hunt. A crouch, the wiggle a cat does as she sets herself (a dot
  // each way), then she goes straight up the way cats do: reared up on her back legs, front paws over her head,
  // swatting at it one then the other. If it's within reach of her rearing up she doesn't need to leave the ground;
  // any higher and she jumps for it.
  const pounce = async (up: number) => {
    const x = snapped()
    setPose(crouch(st.right, UP()))
    for (const shift of [0, 4, -4, 4, 0]) {
      cat.style.translate = `${x + shift}px 0`
      await wait(90)
    }
    let swat = 0
    setPose(reach(st.right, swat))
    const swatting = setInterval(() => setPose(reach(st.right, (swat ^= 1))), 120)
    const high = Math.max(0, Math.min(110, up - REACH)) // what her paws are short of it, rearing up, within reason
    if (high)
      await cat.animate(
        [
          { translate: `${x}px 0`, easing: EASE_OUT },
          { translate: `${x}px ${-high}px`, easing: GRAVITY },
          { translate: `${x}px 0` },
        ],
        { duration: 380 + high * 4 },
      ).finished
    else await wait(720)
    clearInterval(swatting)
    setPose(crouch(st.right, UP())) // landing
    await wait(160)
    if (st.mode !== 'busy') return
    st.mode = 'hunt'
    hunt()
  }

  // A big leap after it off the end of the box: out over the pillar, high, with a stretch at the top. Then she isn't
  // going to make it: a beat in the air, and straight down to where the fallen copy of her is waiting.
  const leapOff = async (side: -1 | 1) => {
    const right = side > 0
    const landing = document.querySelector<HTMLElement>(`[data-landing=${right ? 'right' : 'left'}]`)
    if (!landing) return
    const move = (frames: Keyframe[], duration: number, easing = 'linear') =>
      cat.animate(frames, { duration, easing, fill: 'forwards' }).finished
    const x = snapped()
    setPose(standing(1, right))
    await wait(400) // a look at the gap
    setPose(crouch(right))
    await wait(350)
    const from = cat.getBoundingClientRect()
    const end = landing.getBoundingClientRect()
    const across = x + (end.left + end.width / 2) - (from.left + from.width / 2)
    const down = end.bottom - from.bottom
    setPose(leap(right))
    await move(
      [
        { translate: `${x}px 0`, rotate: '0deg' },
        { translate: `${x + (across - x) * 0.7}px -56px`, rotate: `${side * 8}deg` },
      ],
      480,
      EASE_OUT,
    )
    await move([{ translate: `${across}px -48px`, rotate: `${side * 4}deg` }], 220, 'ease-in-out')
    setPose(flail(right))
    await wait(160)
    await move(
      [
        { translate: `${across}px -48px`, rotate: `${side * 4}deg` },
        { translate: `${across}px ${down}px`, rotate: `${-side * 16}deg` },
      ],
      Math.min(1200, Math.max(500, Math.sqrt(down + 48) * 32)),
      GRAVITY,
    )
    document.documentElement.dataset.cat = right ? 'right' : 'left'
    cat.getAnimations().forEach((a) => a.cancel())
    cat.style.translate = ''
    st.x = 0
    st.mode = 'sleep'
    setPose(SLEEP)
  }

  // The hunt, a frame at a time: where's the pointer, where does her head turn to see it, where does that put her,
  // and is she there yet.
  const hunt = () => {
    const box = cat.offsetParent
    const frame = cat.closest('main')
    if (!box || !frame) return
    const woke = performance.now()
    let last = woke
    let still = woke // when she last stopped
    let moving = false
    let speed = 0 // px per ms, eased up and down so she doesn't start or stop dead
    let paced = 0 // px she's walked this stretch, which is what steps her legs
    let lx = st.right ? 1 : -1 // where she's looking, as a direction, eased so her head comes round and doesn't snap
    let ly = 0
    let behind = 0 // since when the pointer's been behind her
    let blink = woke + 2000 + Math.random() * 3000 // when she next blinks
    const tick = (now: number) => {
      if (st.mode !== 'hunt') return
      const dt = Math.min(50, now - last)
      last = now
      const b = box.getBoundingClientRect()
      const f = frame.getBoundingClientRect()
      const me = cat.getBoundingClientRect()
      const left = cat.offsetLeft + st.x // where she is along the box
      const end = b.width - me.width // and the furthest right she can stand on it
      const out = st.cx < f.left ? -1 : st.cx > f.right ? 1 : 0 // the pointer's gone out past a pillar
      // under the pointer, or at the end of the box nearest where it went
      const goal = out < 0 ? 0 : out > 0 ? end : Math.max(0, Math.min(end, st.cx - b.left - me.width / 2))
      const gap = goal - left
      const side = st.cx - (me.left + me.width / 2) // the pointer, from her middle
      const up = b.top - st.cy // and how far above the top of the box it is
      const awake = now - woke > 450 // a moment to get up before anything

      // Her head. The angle from it (7 dots in from the end she faces, 9 down) to the pointer, eased towards over a
      // tenth of a second, then turned into how far her face slides across her head and which way her pupils sit.
      const dx = st.cx - (me.left + (st.right ? me.width - 28 : 28))
      const dy = st.cy - (me.top + 36)
      const far = Math.hypot(dx, dy)
      const ease = 1 - Math.exp(-dt / 110)
      lx += ((far < 24 ? 0 : dx / far) - lx) * ease // right on top of her, she looks straight out
      ly += ((far < 24 ? 0 : dy / far) - ly) * ease
      if (now > blink + 130) blink = now + 2500 + Math.random() * 3500
      const look: Look = {
        fx: Math.max(-2, Math.min(2, Math.round(lx * 2.2))),
        fy: ly < -0.4 ? -1 : ly > 0.4 ? 1 : 0,
        eye: now > blink ? 'shut' : Math.abs(lx) >= Math.abs(ly) ? (lx > 0 ? 'right' : 'left') : ly > 0 ? 'down' : 'up',
      }

      // Her feet. She sets off once it's more than nine dots away and stops within a dot or two, so she isn't forever
      // shuffling; she walks, and creeps the last stretch.
      const going = awake && Math.abs(gap) > (out ? 1 : moving ? 6 : 36)
      const away = out ? FAR : Math.abs(gap) // gone past a pillar, she runs for it
      const pace = !going ? 0 : away < NEAR ? CREEP : WALK + (RUN - WALK) * Math.min(1, (away - NEAR) / (FAR - NEAR))
      speed = pace > speed ? Math.min(pace, speed + SPEED_UP * dt) : speed + (pace - speed) * (1 - Math.exp(-dt / 220))
      if (going) {
        if (!moving) paced = 0
        moving = true
        st.right = gap > 0
        const step = Math.min(Math.abs(gap), Math.max(speed, 0.012) * dt)
        st.x += Math.sign(gap) * step
        paced += step
        still = now
        behind = 0
      } else {
        moving = false
        speed = 0
        if (out && awake) {
          st.mode = 'busy'
          void leapOff(out)
          return
        }
        // It's behind her: her head's already round, and after a moment the rest of her follows.
        if (Math.abs(side) > 30 && side > 0 !== st.right) {
          behind ||= now
          if (now - behind > 650) st.right = side > 0
        } else behind = 0
        // it's hanging right there above her, and she's had a second to think about it
        if (awake && now - still > 1300 && Math.abs(side) < 60 && up > 0 && up < REACH + 110) {
          st.mode = 'busy'
          void pounce(up)
          return
        }
        if (now - st.moved > NAP) return nap()
      }
      cat.style.translate = `${snapped()}px 0`
      // her tail swings lazily, and quickens when what she's after is in reach
      const keen = !moving && Math.abs(side) < 60 && up > 0 && up < REACH + 110
      const wag = Math.floor(now / (keen ? 150 : 420))
      setPose(moving ? walking(Math.floor(paced / STEP), wag, st.right, look) : standing(wag, st.right, look))
      st.raf = requestAnimationFrame(tick)
    }
    st.raf = requestAnimationFrame(tick)
  }

  const click = (e: React.MouseEvent) => {
    if (st.mode === 'busy') return
    if (st.mode === 'hunt') return nap()
    // with reduced motion she skips the lot and is simply found at the bottom
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
      document.documentElement.dataset.cat = 'left'
      return
    }
    // On a touch screen there's no pointer to hunt, so she takes it to have gone off to the left and goes after it.
    st.cx = matchMedia('(hover: none)').matches ? -1e6 : e.clientX
    st.cy = e.clientY
    st.moved = performance.now()
    st.mode = 'hunt'
    setPose(standing(1, st.right))
    hunt()
  }

  return { click, stop }
}

// a heart of dots, in the pink of her nose
const HEART = ['.#.#.', '#####', '.###.', '..#..']
const PURR = 2600 // ms a purr lasts
const BELLY = 1600 // ms she stays on her back

// Asleep on the box. Goes inside the box (which must be `relative`), sitting on its top edge.
export default function Cat({ className = '' }: { className?: string }) {
  const [pose, setPose] = useState<Pose>(SLEEP)
  const [mood, setMood] = useState<'asleep' | 'purring' | 'belly'>('asleep') // being petted, on a touch screen
  const settle = useRef(0)
  const [touch, setTouch] = useState(false) // no hover: a touch screen
  const me = useRef<HTMLButtonElement>(null)
  const cat = useRef<ReturnType<typeof stalk>>(null)

  useEffect(() => {
    if (!me.current) return
    setTouch(matchMedia('(hover: none)').matches)
    const stalker = (cat.current = stalk(me.current, setPose))
    return () => {
      stalker.stop()
      clearTimeout(settle.current)
    }
  }, [])

  const pet = () => {
    clearTimeout(settle.current)
    if (mood === 'purring') {
      setMood('belly')
      setPose(fallen())
      settle.current = window.setTimeout(() => {
        setPose(SLEEP)
        setMood('asleep')
      }, BELLY)
      return
    }
    setMood('purring')
    settle.current = window.setTimeout(() => setMood('asleep'), PURR)
  }

  return (
    <button
      ref={me}
      type="button"
      aria-label={touch ? 'Pet the cat' : pose === SLEEP ? 'Wake the cat' : 'Let the cat sleep'}
      onClick={(e) => (touch ? pet() : cat.current?.click(e))}
      className={`cursor-pointer [[data-cat]_&]:invisible ${className}`}
    >
      <Dots
        art={pose}
        inks={FUR}
        solid
        className={`block ${mood === 'purring' ? 'animate-[purr_120ms_steps(1)_infinite] motion-reduce:animate-none' : ''}`}
      />
      {/* while she's petted, two hearts drift up where her z's were */}
      {mood !== 'asleep' &&
        [0, 1].map((n) => (
          <span
            key={`${mood}${n}`}
            aria-hidden="true"
            className="absolute -top-3 right-1 animate-[snooze_1.6s_ease-out_both] opacity-0 motion-reduce:hidden"
            style={{ animationDelay: `${n * 450}ms` }}
          >
            <Dots art={HEART} inks={{ '#': FUR.P }} />
          </span>
        ))}
      {/* two z's, one after the other, drifting up and away from her head */}
      {pose === SLEEP && mood === 'asleep' &&
        [0, 1].map((n) => (
          <span
            key={n}
            aria-hidden="true"
            className="absolute -top-2 right-0 animate-[snooze_4s_ease-out_infinite] font-hand text-note text-fg/35 opacity-0 motion-reduce:hidden"
            style={{ animationDelay: `${n * 2}s`, fontSize: n ? '0.875rem' : undefined }}
          >
            z
          </span>
        ))}
    </button>
  )
}

// Where she lands, straight down from where she jumped, one of these on each side of the frame: on her back, with a
// note beside her that she's fine. Laid out from the start (so the jump can aim for it) but invisible until she's
// there. On the right everything is the other way round: her head and the note are on the outside.
const SIDES = {
  left: { show: '[[data-cat=left]_&]:visible', row: '' },
  right: { show: '[[data-cat=right]_&]:visible', row: 'flex-row-reverse' },
}
export function FallenCat({ side, className = '' }: { side: 'left' | 'right'; className?: string }) {
  return (
    <div className={`invisible flex items-end gap-3 ${SIDES[side].show} ${SIDES[side].row} ${className}`}>
      {/* the note on the ground beside her, its baseline on the floor she's lying on */}
      <span className="font-hand text-note whitespace-nowrap text-fg/35">she&apos;s fine</span>
      <button
        type="button"
        aria-label="Put the cat back to bed"
        onClick={() => delete document.documentElement.dataset.cat}
        className="cursor-pointer"
        data-landing={side}
      >
        <Dots art={fallen(side === 'right')} inks={FUR} className="block" />
      </button>
    </div>
  )
}
