'use client'

import { useEffect, useRef, useState } from 'react'
import { Dots } from '@/components/site/Section'
import { LEAP, DROP, EASY, hanging, jumping, play, READY, ROLLED, rolling, standing, STEP, walking, type Body, type Hold, type Look, type Play } from '@/components/site/cat-pose'

// Ali's cat, a calico, in the dots, coloured like the vine and the shelf and dimmer at night. She starts asleep on top
// of the activity box, the way cats sleep on whatever you're working on: curled on her side, head on her paws, tail
// round the front, her back rising a dot and falling as she breathes, the odd z drifting up.
// Click her and she wakes and hunts the pointer. Her head follows it wherever it is, turning and tipping to its angle
// with her eyes on it, and she blinks now and then. She goes along the top of the box to get under it, picking up
// speed the further it is, up to a run, and slowing to a creep as she closes in, and if it's behind her, her head comes round first and the rest of her
// a moment after. When it's down by her feet, over the edge of the box or right in front of her she plays
// with it: crouched over it tapping and swiping, or with a leg hung over the edge fishing for it, or batting at it, with
// a stare in between (see `plan`). When it hangs above her she crouches, wiggles and goes straight up after it, reared up with her
// front paws swatting, jumping if it's out of reach (see `act`). If it goes out past one of the
// frame's pillars she goes to that end of the box and leaps after it, out over the pillar, doesn't make it, and drops
// straight down to land on her back by the foot of the frame, fine. Click her there and she's back asleep up top.
// Left alone for a while, or clicked again, she lies down where she is.
//
// A finger isn't something to hunt, so on a touch screen she's petted instead (see `petting`): tap her or stroke her and
// she purrs, a fine tremble you can feel in the phone too, her fur giving under your finger and hearts coming off it. Pet her
// enough and she rolls onto her back, and if you fall for that and touch her belly she kicks. Then she curls up and goes
// back to sleep. She never leaves the box.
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

// How fast she goes depends on how far she has to go. Close in she creeps; a little way off she walks; the further it
// is past that the faster she wants to go, up to a run. She doesn't get there at once: she picks up speed a little at
// a time (about two seconds from a walk to a run), and eases off quicker than that as she closes in.
const CREEP = 0.032 // px per ms, the last stretch
const WALK = 0.06 // an easy walk
const RUN = 0.24 // flat out
const NEAR = 120 // px from where she's headed at which she drops to a creep
const FAR = 520 // and at which she wants to be running
const SPEED_UP = 0.0001 // px per ms, per ms: how quickly she picks up speed
const REACH = 128 // px above the box her paws get to when she rears up
const HEAD = 84 // px above the box the top of her head is: over that she has to jump for it
const BELOW = 64 // and how far below the edge of the box she still tries to fish it out
const NAP = 10_000 // ms without the pointer moving before she gives up and lies down
const GRAVITY = 0.0021 // px per ms, per ms. For a cat this size it'd be about 0.003; a little under that you can see what she does.

type Pose = string[]

// What she does next with what she's playing with, as a list of moves: where her near paw goes, and her far one if that's in
// it too, as offsets from the thing in dots (or back under her), how she holds her body for it if not the way she waits
// (chest, tip, head: see `Hold`), how long it takes in ms and how it gets there. Cats are quick on the way in and slow on
// the way back, and then they stop and look at it, so that's what these are, never the same twice.
type Move = { at?: [number, number]; far?: [number, number]; body?: [number, number, number, number]; ms: number; how?: 'strike'; stare?: boolean; wiggle?: boolean }
const between = (a: number, b: number) => a + Math.random() * (b - a)
function plan(way: Play): Move[] {
  const stare = (a: number, b: number, rest: Partial<Move> = {}): Move => ({ ms: between(a, b), stare: true, ...rest })
  const dice = Math.random()
  if (way === 'edge') {
    // over and down, a scoop or two, and hang there; now and then she brings it back up to think
    const down: Move['body'] = [4, -12, 0, 2]
    const scoops = Array.from({ length: dice < 0.4 ? 1 : 2 }, (): Move[] => [
      { at: [-1.5, -0.4], body: down, ms: between(170, 230) },
      { at: [1.6, -1.4], body: down, ms: between(220, 300) },
    ]).flat()
    const over: Move[] = [{ at: [0.8, -4], ms: 220 }, { at: [0, 0], body: down, ms: 170 }, ...scoops, { at: [0, 0], body: down, ms: 200 }, stare(350, 900, { at: [0, 0], body: down })]
    return dice > 0.6 ? [...over, { ms: 320 }, stare(400, 900)] : over
  }
  if (way === 'face') {
    const bat: Move[] = [
      { at: [2.6, 3.4], body: [0, 7, 0.5, -0.5], ms: between(150, 210) },
      { at: [0, 0], body: [0, 9, -0.5, 0], ms: 80, how: 'strike' },
      { at: [0.2, 3.4], body: [0, 6, 0, 0], ms: 130 },
    ]
    return [...bat, ...(dice < 0.35 ? bat : []), { ms: 260 }, stare(350, 1100)]
  }
  if (dice < 0.45) {
    // a pat or a few, testing it, her head going down after her paw
    const pat: Move[] = [
      { at: [1, -2.8], body: [2, -4, 0, 0.5], ms: between(120, 170) },
      { at: [0, 0], body: [3, -7, 0, 2], ms: 75, how: 'strike' },
      { at: [0, 0], body: [3, -7, 0, 2], ms: 70 },
    ]
    return [...Array.from({ length: 1 + Math.floor(Math.random() * 3) }, () => pat).flat(), { ms: 260 }, stare(350, 1200)]
  }
  if (dice < 0.8) {
    // the pounce: down low, a wiggle, up off her front feet and down on it with both paws and her nose
    const on: Partial<Move> = { at: [-0.8, 0], far: [1.4, 0], body: [3.4, -8, 0, 2.5] }
    return [
      { body: [3.4, -7, 0, 2], ms: 200 },
      stare(420, 640, { body: [3.4, -7, 0, 2], wiggle: true }),
      { at: [-1, -5], far: [0.8, -3.6], body: [0, 13, 0, 0], ms: 170 },
      { ...on, ms: 95, how: 'strike' },
      stare(600, 1300, on),
      { ms: 320 },
      stare(300, 800),
    ]
  }
  // hooked, and drawn in under her
  return [
    { at: [-0.8, -2.4], body: [2.6, -6, 0, 1.5], ms: 160 },
    { at: [-1, 0], body: [3, -7, 0, 2], ms: 75, how: 'strike' },
    { at: [2.4, 0], body: [2.2, -4, 0.5, 2], ms: between(240, 330) },
    { ms: 200 },
    stare(300, 900),
  ]
}

const clamp = (n: number, low: number, high: number) => Math.max(low, Math.min(high, n))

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
  // the page's cursor is a laser pointer while she's after it
  const laser = (on: boolean) => document.documentElement.toggleAttribute('data-laser', on)
  const stop = () => {
    laser(false)
    removeEventListener('pointermove', follow)
    cancelAnimationFrame(st.raf)
    st.mode = 'sleep'
  }

  const snapped = () => Math.round(st.x / 4) * 4 // she only ever stands on a whole dot

  const nap = () => {
    cancelAnimationFrame(st.raf)
    laser(false)
    st.mode = 'sleep'
    setPose(SLEEP)
  }

  // Her body going through a jump: from however she is through each of `keys` in turn, `ms` each, starting gently and
  // ending gently unless it's a push ('in') or a landing ('out'). `at` puts her where she is at a given time.
  type Key = { ms: number; to: Body | (() => Body); how?: 'in' | 'out'; look?: Look }
  let body: Body = LEAP.stand
  const act = (keys: Key[], at: (ms: number) => void) =>
    new Promise<void>((done) => {
      let left = keys
      let from = body
      let begun = performance.now()
      const start = begun
      let drew = 0
      const step = (now: number) => {
        while (left.length && now - begun >= left[0].ms) {
          const { to, ms } = left[0]
          from = body = typeof to === 'function' ? to() : to
          begun += ms
          left = left.slice(1)
        }
        at(now - start)
        if (left.length) {
          const { to, ms, how } = left[0]
          const t = Math.max(0, (now - begun) / ms)
          const p = how === 'in' ? t * t : how === 'out' ? 1 - (1 - t) ** 2 : 0.5 - Math.cos(Math.PI * t) / 2
          const end = typeof to === 'function' ? to() : to
          body = from.map((n, i) => n + (end[i] - n) * p)
        }
        if (now - drew > 24 || !left.length) {
          drew = now
          setPose(jumping(body.map((n) => Math.round(n * 2) / 2), st.right, left[0]?.look ?? UP()))
        }
        if (left.length) st.raf = requestAnimationFrame(step)
        else done()
      }
      st.raf = requestAnimationFrame(step)
    })
  // down on her haunches, and the wiggle a cat does as she sets herself, a dot each way
  const SET = 240
  const WIGGLE = 340
  const set = (look: Look): Key[] => [
    { ms: SET, to: LEAP.gather, look },
    { ms: WIGGLE, to: LEAP.gather, look },
  ]
  const wiggle = (ms: number) => (ms > SET && ms < SET + WIGGLE ? [4, 0, -4, 0][Math.floor((ms - SET) / 85) % 4] : 0)

  // Up at the pointer and back down, then on with the hunt. She sets herself, her back legs drive her up and her front
  // paws go for the thing itself, wherever it's got to, one and then the other. If it's within reach of her reared up she
  // stays on her feet for that; any higher and she leaves the ground, as high as it takes, going up and coming down the way
  // anything thrown does. She lands on her back feet, comes down on to her front, and her legs take it.
  const pounce = async (up: number) => {
    const x = snapped()
    const short = up - REACH
    const high = short > 0 ? Math.max(20, Math.min(130, short)) : 0
    const rise = Math.sqrt((2 * high) / GRAVITY) // ms to the top
    const off = SET + WIGGLE + 200 // when her feet leave the ground, if they do
    const me = cat.getBoundingClientRect()
    const room = cat.offsetParent!.getBoundingClientRect()
    let y = 0
    let over = 0
    // the thing, in her dots, from where she is
    const thing = () => [(st.right ? me.right + over - st.cx : st.cx - me.left - over) / 4 - 1, 22 - (me.bottom - y - st.cy) / 4]
    // she takes off so she's under it
    const under = st.cx - (me.left + me.width / 2) - (st.right ? -4 : 4)
    const drift = Math.max(room.left - me.left, Math.min(room.right - me.right, Math.max(-48, Math.min(48, under))))
    const swat = (how: Body, near: boolean) => () => {
      const [tx, ty] = thing()
      const to = [...how]
      to.splice(near ? 4 : 6, 2, tx, Math.min(-3, ty))
      to.splice(near ? 6 : 4, 2, tx + 3, Math.min(-3, ty) + 5)
      return to
    }
    const look = UP()
    await act(
      [
        ...set(look),
        { ms: 120, to: LEAP.push, how: 'in' },
        { ms: 80, to: swat(LEAP.stretch, true) },
        ...(high
          ? [
              { ms: rise * 0.75, to: swat(LEAP.rise, true) },
              { ms: rise * 0.35, to: swat(LEAP.top, false) },
              { ms: rise * 0.3, to: swat(LEAP.top, true) },
              { ms: rise * 0.4, to: LEAP.fall },
              { ms: rise * 0.2, to: LEAP.touch },
            ]
          : [
              ...[false, true, false, true].map((near) => ({ ms: 140, to: swat(LEAP.stretch, near) })),
              { ms: 170, to: LEAP.touch, how: 'in' as const },
            ]),
        { ms: 110, to: LEAP.land, how: 'out' },
        { ms: 240, to: LEAP.stand },
      ],
      (ms) => {
        const t = Math.max(0, Math.min(2 * rise, ms - off))
        y = high && t ? high * (1 - ((t - rise) / rise) ** 2) : 0
        const p = Math.max(0, Math.min(1, (ms - off + 200) / (200 + rise)))
        over = drift * p * (2 - p)
        cat.style.translate = `${x + over + wiggle(ms)}px ${-y}px`
      },
    )
    if (st.mode !== 'busy') return
    st.x = x + drift
    st.mode = 'hunt'
    hunt()
  }

  // A big leap after it off the end of the box, out over the pillar, stretched out long. She isn't going to make it: past the
  // top of it her legs start going, and she turns over the wrong way as she falls, to land on her back where the fallen copy
  // of her is waiting.
  const leapOff = async (side: -1 | 1) => {
    const right = side > 0
    const landing = document.querySelector<HTMLElement>(`[data-landing=${right ? 'right' : 'left'}]`)
    if (!landing) return
    st.right = right
    const x = snapped()
    const from = cat.getBoundingClientRect()
    const end = landing.getBoundingClientRect()
    const across = end.left + end.width / 2 - (from.left + from.width / 2)
    const down = end.bottom - from.bottom
    const HOP = 72 // px she gets up to
    const rise = Math.sqrt((2 * HOP) / GRAVITY)
    const drop = Math.sqrt((2 * (HOP + down)) / GRAVITY)
    const ahead: Look = { fx: side * 2, fy: 0, eye: right ? 'right' : 'left' }
    const oh: Look = { fx: 0, fy: 1, eye: 'wide' }
    const off = 320 + SET + WIGGLE + 110
    const out = rise + 260 // she's clear of the pillar by then
    const TURN = 420 // ms over which she goes over
    let turning = 0
    // her legs going, looking for something to stand on
    const paddle = (): Body => {
      const t = performance.now() / 55
      return LEAP.drop.map((n, i) => (i > 3 && i < 12 ? n + (i % 2 ? 1.4 : 3) * Math.sin(t + i * 1.9) : n))
    }
    await act(
      [
        { ms: 320, to: LEAP.stand, look: ahead }, // a look at the gap
        ...set(ahead),
        { ms: 110, to: LEAP.launch, how: 'in', look: ahead },
        { ms: rise * 0.7, to: LEAP.long, how: 'out', look: ahead },
        { ms: rise * 0.3 + 120, to: LEAP.drop, look: ahead },
        { ms: Math.max(80, drop - 120 - TURN), to: paddle, look: oh },
      ],
      (ms) => {
        const t = Math.max(0, ms - off)
        const p = Math.min(1, t / out)
        cat.style.translate = `${x + across * p * (2 - p) + wiggle(ms - 320)}px ${t ? 0.5 * GRAVITY * (t - rise) ** 2 - HOP : 0}px`
        turning = t
      },
    )
    // over she goes; these drawings are two dots wider, to her left
    await new Promise<void>((done) => {
      const begun = performance.now() - turning
      const step = (now: number) => {
        const t = Math.min(rise + drop, now - begun)
        const p = 1 - (rise + drop - t) / TURN
        cat.style.translate = `${x + across + 4}px ${0.5 * GRAVITY * (t - rise) ** 2 - HOP}px`
        setPose(rolling(Math.round((0.35 + 0.65 * Math.max(0, p)) * ROLLED) / ROLLED, Math.floor(now / 45) % 8, right))
        if (t < rise + drop) st.raf = requestAnimationFrame(step)
        else done()
      }
      st.raf = requestAnimationFrame(step)
    })
    document.documentElement.dataset.cat = right ? 'right' : 'left'
    // a bounce, not much of one
    landing.animate([{ translate: '0 0', easing: 'cubic-bezier(0,0,0.4,1)' }, { translate: '0 -12px', easing: 'cubic-bezier(0.6,0,1,1)' }, { translate: '0 0' }], 260)
    laser(false)
    cat.style.translate = ''
    st.x = 0
    st.mode = 'sleep'
    body = LEAP.stand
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
    let paws = st.right // the way she faces to get a paw to it
    let way: Play | null = null // how she's playing with it, if she is
    let moves: Move[] = [] // and what she still has to do
    let begun = 0 // when it started on the first of them
    let hold: Hold = READY.ground // how she's holding herself
    let off = hold // and how she was when it did
    let tx = EASY.ground // where the thing is, followed a little late
    let ty = 20.3
    let drawn = '' // the way she's drawn just now
    let drew = 0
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
      const up = b.top - st.cy // how far above the top of the box the pointer is
      const low = !out && up < HEAD && up > -BELOW // low enough to get a paw to
      const along = (x: number) => Math.max(0, Math.min(end, x))
      // With her paw at it, it's just in from the end she faces. She keeps the side she's using until the other is a good
      // deal nearer.
      const height = 22 - up / 4 // in her dots, down from the top of her; the ground's at 22
      const slack = way ? 0.8 : 0 // so she doesn't dither between two ways of going at it
      const suits = (w: Play) => (w === 'edge' ? height > 22.6 - slack : w === 'face' ? height < 12 + slack : height >= 12 - slack && height <= 22.6 + slack)
      const wants: Play = way && suits(way) ? way : suits('edge') ? 'edge' : suits('face') ? 'face' : 'ground'
      const arm = (EASY[wants] + 1) * 4
      const [facingLeft, facingRight] = [along(st.cx - b.left - arm), along(st.cx - b.left - me.width + arm)]
      if (!low) paws = st.right
      else if (Math.abs((paws ? facingLeft : facingRight) - left) + 44 < Math.abs((paws ? facingRight : facingLeft) - left)) paws = !paws
      // at the pointer with a paw, under it, or at the end of the box nearest where it went
      const goal = out < 0 ? 0 : out > 0 ? end : low ? (paws ? facingRight : facingLeft) : along(st.cx - b.left - me.width / 2)
      const gap = goal - left
      const side = st.cx - (me.left + me.width / 2) // the pointer, from her middle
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
      const going = awake && Math.abs(gap) > (out ? 1 : moving ? (low ? 3 : 6) : low ? 14 : 36)
      const away = out ? FAR : Math.abs(gap) // gone past a pillar, she runs for it
      const pace = !going ? 0 : away < NEAR ? CREEP : WALK + (RUN - WALK) * Math.min(1, (away - NEAR) / (FAR - NEAR))
      speed = pace > speed ? Math.min(pace, speed + SPEED_UP * dt) : speed + (pace - speed) * (1 - Math.exp(-dt / 220))
      if (going) {
        if (!moving) paced = 0
        moving = true
        st.right = low && Math.abs(gap) < 48 ? paws : gap > 0 // a step or two back needs no turning round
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
        if (low) st.right = paws
        else if (Math.abs(side) > 30 && side > 0 !== st.right) {
          behind ||= now
          if (now - behind > 650) st.right = side > 0
        } else behind = 0
        // it's hanging right there over her head, and she's had a second to think about it
        if (awake && now - still > 1300 && Math.abs(side) < 60 && up >= HEAD && up < REACH + 110) {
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
      if (!moving && low && awake) {
        const [x, y] = [(st.right ? me.right - st.cx : st.cx - me.left) / 4 - 1, height]
        const near = 1 - Math.exp(-dt / 70)
        // no further than she can put a paw without straightening her leg: past that she'll step
        const [ax, ay] = wants === 'edge' ? [clamp(x, 6.5, 10), clamp(y, 22, 25)] : wants === 'face' ? [clamp(x, 2.5, 6), Math.max(6.5, y)] : [clamp(x, 5, 9), clamp(y, 18.5, 20.3)]
        tx += (ax - tx) * near
        ty += (ay - ty) * near
        // On to the next thing her paw has to do, or a new idea if it's done or the thing has gone somewhere else. If it moves
        // while she's staring at it she's on it.
        if (way !== wants) moves = []
        const now0 = moves[0]
        if (now0 && (now - begun >= now0.ms || (now0.stare && now - begun > 160 && now - st.moved < 60))) moves = moves.slice(1)
        if (moves[0] !== now0 || !moves.length) {
          if (!moves.length) moves = plan(wants)
          begun = now
          off = hold
        }
        way = wants
        const { at, far: both, body, ms, how, stare, wiggle } = moves[0]
        const t = Math.min(1, (now - begun) / (stare ? 220 : ms))
        const p = how === 'strike' ? t * t : 0.5 - Math.cos(Math.PI * t) / 2
        const rest = READY[way]
        const to = [...(at ? [tx + at[0], ty + at[1]] : rest.slice(0, 2)), ...(both ? [tx + both[0], ty + both[1]] : rest.slice(2, 4)), ...(body ?? rest.slice(4))]
        hold = off.map((from, n) => from + (to[n] - from) * p) as Hold
        const held = hold.map((n) => Math.round(n * 2) / 2) as Hold
        const swish = Math.floor(now / (stare && !wiggle ? 520 : 190))
        if (wiggle) cat.style.translate = `${snapped() + [0, 4, 0, -4][Math.floor((now - begun) / 80) % 4]}px 0`
        const doing = [way, ...held, swish % 4, st.right, look.fx, look.fy, look.eye].join()
        if (doing !== drawn && now - drew > 32) {
          setPose(play(way, held, swish, st.right, look))
          drawn = doing
          drew = now
        }
      } else {
        way = null
        moves = []
        hold = READY[wants]
        drawn = ''
        setPose(moving ? walking(Math.floor(paced / STEP), wag, st.right, look) : standing(wag, st.right, look))
      }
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
    st.cx = e.clientX
    st.cy = e.clientY
    st.moved = performance.now()
    st.mode = 'hunt'
    laser(true)
    setPose(standing(1, st.right))
    hunt()
  }

  return { click, stop, asleep: () => st.mode === 'sleep' }
}

// a heart of dots, in the pink of her nose
const HEART = ['.#.#.', '#####', '.###.', '..#..']
const PURR = 2600 // ms she goes on purring after you stop
const BELLY = 4200 // ms she stays on her back
const ROLL = 720 // ms it takes her to get there
const STROKE = 26 // px of stroking that counts as one pet
const ENOUGH = 12 // pets before she rolls over; a tap is two of them

// Being petted: the same curl, not breathing the slow way, with her eyes shut happy.
const HAPPY = SLEEP.map((row) => row.replace(/[ko]/g, '.'))
HAPPY[4] = '..WWWKKOOOOOOOWWWwwKKEWWWWEOOO'
HAPPY[5] = '.WWWWWWOOOOOOWWWWwwWEWEWWWEWEO'
// And with a finger on her: her fur gives under it, two dots in the middle of it and one round the edge, and only one on
// her head, which flattens her ears.
const pressed = Array.from({ length: SLEEP[0].length }, (_, col) => {
  const rows = HAPPY.map((row) => [...row])
  rows[0].forEach((_, x) => {
    const near = Math.abs(x - col)
    const top = rows.findIndex((row) => row[x] !== '.')
    const deep = near > 4 ? 0 : near > 2 || x > 18 ? 1 : 2
    for (let y = top; y < top + deep; y++) rows[y][x] = '.'
  })
  return rows.map((row) => row.join(''))
})

// A purr you can feel, on phones that let a page buzz them (Android): short pulses about 23 to the second, near enough a
// cat's, each one longer and then shorter again so it swells with her breath.
const PULSES = 48
const PULSE = 44 // ms
const HUM = Array.from({ length: PULSES }, (_, i) => Math.round(8 + 12 * Math.sin((Math.PI * i) / PULSES) ** 2)).flatMap((on) => [on, PULSE - on])
const KICKS = [28, 50, 28, 50, 34, 60, 40, 60, 40] // and her back feet
// (a page can't until it's been tapped once, and Chrome complains if it tries)
const buzz = (pattern: number[] | 0) => navigator.userActivation?.hasBeenActive !== false && navigator.vibrate?.(pattern)

type Mood = 'asleep' | 'purring' | 'belly'
// Apart from the drawing of her, like `stalk`: what a finger on her does. `x` is how far along her it is, in px.
function petting(show: { pose: (pose: Pose) => void; mood: (mood: Mood) => void; heart: (x: number) => void }) {
  let mood: Mood = 'asleep'
  let held = false
  let love = 0
  let went = 0 // px stroked since the last one that counted
  let last = [0, 0]
  let timer = 0
  let hum = 0
  let raf = 0
  const feel = (next: Mood, pose: Pose) => {
    show.mood((mood = next))
    show.pose(pose)
  }
  const purr = () => {
    clearInterval(hum)
    buzz(HUM)
    hum = window.setInterval(() => buzz(HUM), PULSES * PULSE)
  }
  const stop = () => {
    clearTimeout(timer)
    clearInterval(hum)
    cancelAnimationFrame(raf)
    if (mood !== 'asleep') buzz(0)
    mood = 'asleep'
    held = false
    love = went = 0
  }
  const sleep = () => {
    stop()
    feel('asleep', SLEEP)
  }
  const under = (x: number) => pressed[Math.max(0, Math.min(pressed.length - 1, Math.floor(x / 4)))]
  const pet = (x: number, much: number) => {
    love += much
    show.heart(x)
    if (love < ENOUGH) return
    feel('belly', rolling(0))
    roll(1, () => {
      held = false
      timer = window.setTimeout(back, BELLY)
    })
  }
  // Over onto her back (`to` 1) or back into her curl (0), and nothing gets through till she's there.
  const roll = (to: 0 | 1, then: () => void) => {
    held = true
    clearTimeout(timer)
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
      show.pose(rolling(to))
      return then()
    }
    const start = performance.now()
    const step = (now: number) => {
      const t = Math.max(0, Math.min(1, (now - start) / ROLL))
      show.pose(rolling(Math.round((to ? t : 1 - t) * ROLLED) / ROLLED))
      if (t < 1) raf = requestAnimationFrame(step)
      else then()
    }
    raf = requestAnimationFrame(step)
  }
  const back = () => roll(0, sleep)
  // It was a trap: her back legs go, and that's you done.
  const kick = (n = 0) => {
    if (!n) {
      stop()
      mood = 'belly'
      held = true // and nothing else gets through till she's finished
      buzz(KICKS)
    }
    if (n > 9) return back()
    show.pose(rolling(1, (n * 3) % 8))
    timer = window.setTimeout(() => kick(n + 1), 60)
  }
  return {
    stop,
    down(x: number, y: number) {
      if (mood === 'belly') return held ? undefined : kick()
      clearTimeout(timer)
      held = true
      last = [x, y]
      feel('purring', under(x))
      purr()
      pet(x, 2)
    },
    move(x: number, y: number) {
      if (!held || mood !== 'purring') return
      went += Math.hypot(x - last[0], y - last[1])
      last = [x, y]
      show.pose(under(x))
      if (went < STROKE) return
      went = 0
      pet(x, 1)
    },
    up(scrolled = false) {
      if (!held || mood !== 'purring') return
      if (scrolled && love < 4) return sleep() // you were only going past
      held = false
      show.pose(HAPPY)
      purr() // again, in case that was the page's first tap
      timer = window.setTimeout(sleep, PURR)
    },
  }
}

// Asleep on the box. Goes inside the box (which must be `relative`), sitting on its top edge.
export default function Cat({ className = '' }: { className?: string }) {
  const [pose, setPose] = useState<Pose>(SLEEP)
  const [mood, setMood] = useState<Mood>('asleep') // being petted
  const [hearts, setHearts] = useState<{ id: number; x: number }[]>([])
  const [touch, setTouch] = useState(false) // a finger, going by the screen and then by what last touched her
  const [taps, setTaps] = useState(false) // an iPhone, which only buzzes for a switch
  const me = useRef<HTMLButtonElement>(null)
  const cat = useRef<ReturnType<typeof stalk>>(null)
  const pets = useRef<ReturnType<typeof petting>>(null)

  useEffect(() => {
    if (!me.current) return
    setTouch(matchMedia('(hover: none)').matches)
    setTaps('switch' in HTMLInputElement.prototype && navigator.maxTouchPoints > 0)
    const stalker = (cat.current = stalk(me.current, setPose))
    let id = 0
    const petter = (pets.current = petting({
      pose: setPose,
      mood: setMood,
      heart: (x) => setHearts((all) => [...all.slice(-5), { id: id++, x }]),
    }))
    return () => {
      stalker.stop()
      petter.stop()
    }
  }, [])

  const at = (e: React.PointerEvent): [number, number] => {
    const r = me.current!.getBoundingClientRect()
    return [e.clientX - r.left, e.clientY - r.top]
  }
  const finger = {
    onPointerDown: (e: React.PointerEvent) => {
      const soft = e.pointerType !== 'mouse'
      setTouch(soft)
      if (soft && e.isPrimary && cat.current?.asleep()) pets.current?.down(...at(e))
    },
    onPointerMove: (e: React.PointerEvent) => e.isPrimary && pets.current?.move(...at(e)),
    onPointerUp: () => pets.current?.up(),
    onPointerCancel: () => pets.current?.up(true), // it was scrolling the page
    onClick: (e: React.MouseEvent) => {
      if (touch && cat.current?.asleep()) {
        // from a keyboard or a screen reader, on her head
        if (e.detail === 0) {
          pets.current?.down(92, 0)
          pets.current?.up()
        }
        return
      }
      pets.current?.stop()
      setMood('asleep')
      cat.current?.click(e)
    },
  }

  return (
    <>
      <button
        ref={me}
        type="button"
        data-cursor={pose === SLEEP ? 'wake' : undefined}
        style={{ marginBottom: hanging.has(pose) ? -DROP * 4 : undefined }}
        aria-label={touch ? 'Pet the cat' : pose === SLEEP ? 'Wake the cat' : 'Let the cat sleep'}
        {...finger}
        // sideways is stroking her, up and down is still the page; and a finger gets some room round her
        className={`cursor-pointer touch-pan-y [[data-cat]_&]:invisible pointer-coarse:before:absolute pointer-coarse:before:-inset-x-3 pointer-coarse:before:-top-4 pointer-coarse:before:bottom-0 ${className}`}
      >
        <Dots
          art={pose}
          inks={FUR}
          solid
          className={`block ${mood !== 'asleep' ? 'animate-[purr_88ms_steps(1)_infinite] motion-reduce:animate-none' : ''}`}
        />
        {/* while she's petted, hearts drift up from where your finger is */}
        {hearts.map(({ id, x }) => (
          <span
            key={id}
            aria-hidden="true"
            onAnimationEnd={() => setHearts((all) => all.filter((h) => h.id !== id))}
            className="pointer-events-none absolute -top-3 animate-[snooze_1.4s_ease-out_both] opacity-0 motion-reduce:hidden"
            style={{ left: Math.max(0, Math.min(120, x)) - 10 }}
          >
            <Dots art={HEART} inks={{ '#': FUR.P }} />
          </span>
        ))}
        {/* two z's, one after the other, drifting up and away from her head */}
        {pose === SLEEP &&
          mood === 'asleep' &&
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
      {/* An iPhone won't let a page buzz it, but it does tick by itself when a finger flips one of its own switches, so there
          one lies over her, unseen, and passes on what the finger does. */}
      {taps && (pose === SLEEP || mood !== 'asleep') && (
        <input
          type="checkbox"
          {...{ switch: '' }}
          aria-hidden="true"
          tabIndex={-1}
          onFocus={(e) => e.currentTarget.blur()}
          {...finger}
          className={`h-14 w-34 cursor-pointer touch-pan-y opacity-0 [[data-cat]_&]:invisible ${className}`}
        />
      )}
    </>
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
        <Dots art={rolling(1, -1, side === 'right')} inks={FUR} className="block" />
      </button>
    </div>
  )
}
