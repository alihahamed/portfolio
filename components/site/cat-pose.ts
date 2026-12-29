// The awake cat. Her body is drawn from shapes rather than typed out dot by dot: a few ellipses (chest, belly, haunch,
// shoulder, neck), a curve for a tail and two-part legs, in model units of one dot, facing left, with the ground at
// the bottom. Each dot is coloured by what it falls in (far legs in shade, then tail, body, near legs, each over the
// last) and where on her it is, which is where her calico patches are. Her head goes on after and is its own moving
// part (see `head`). The result is rows of ink letters for `Dots`. Every pose is the same drawing with her legs, tail,
// height and head changed, so walking, crouching, leaping and falling all stay the same cat.

type P = [number, number]
type Leg = { near: boolean; hip: P; knee: P; paw: P; over?: boolean } // `over`: held up in front of her face
// Where she's looking: how far her face has turned across her head (`fx` -2 to 2, `fy` -1 to 1) and what her eyes
// are doing.
export type Look = { fx: number; fy: number; eye: 'left' | 'right' | 'up' | 'down' | 'shut' | 'wide' }
// `tilt` turns her body nose-up by that many degrees about her hips, for rearing up; `lift` is the rows of room it
// needs above her, `up` how many dots her body is carried off where it stands, and `drop` the rows below the ground, for a paw over the edge. Legs and the end of her tail are given where they end up, not turned with her.
type Pose = {
  legs: Leg[]
  bob?: number
  tail?: [P, P]
  look?: Look
  right?: boolean
  tilt?: number
  up?: number
  lift?: number
  drop?: number
  nod?: P // her head carried further along (as if facing left) and down
}
const HIPS: P = [20, 13] // what she rears up about

// 36 by 22 of cat, with a dot of room each side and two above for her head to move into
const PX = 1
const PY = 2
const W = 36 + 2 * PX
const H = 22 + PY

const inEll = (x: number, y: number, cx: number, cy: number, rx: number, ry: number) =>
  ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1
function inSeg(x: number, y: number, [ax, ay]: P, [bx, by]: P, r0: number, r1: number) {
  const dx = bx - ax
  const dy = by - ay
  const t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1e-9)))
  return (x - ax - t * dx) ** 2 + (y - ay - t * dy) ** 2 <= (r0 + (r1 - r0) * t) ** 2
}
const curve = (a: P, b: P, c: P): P[] =>
  Array.from({ length: 25 }, (_, i) => {
    const t = i / 24
    return [
      (1 - t) ** 2 * a[0] + 2 * (1 - t) * t * b[0] + t * t * c[0],
      (1 - t) ** 2 * a[1] + 2 * (1 - t) * t * b[1] + t * t * c[1],
    ]
  })

// Her head, turned to face you: a cat's face reads even this small from the front and not at all in profile. It's a
// fixed round outline (7, 9, 11, 11, 11, 9, 7 dots across) with an ear perched on each side of the top, and her face
// is a picture laid over that outline which slides about inside it. Slide it towards something and her head looks
// turned towards it, the way a ball with a face on it does: more of her far cheek shows, her near eye comes up to the
// edge, her brow drops when she looks down and lifts out of sight when she looks up.
const SKULL = ['..#######..', '.#########.', '###########', '###########', '###########', '.#########.', '..#######..']
const EARS = ['.K.......O.', '.KP.....PO.']
const HEAD = SKULL[0].length
// The picture, by where on her unturned face a dot is: black over one side of the top of her head and ginger over the
// other with a blaze between, kept up there so her eyes sit on cream and show; two eyes each two dots square, a pink nose, the corners of her mouth, a blush on each
// cheek. It carries on past the edges so there's something to slide in.
function face(u: number, v: number, eye: Look['eye']) {
  if ((v === 2 || v === 3) && (u === 2 || u === 3 || u === 7 || u === 8)) {
    // An eye: a dark pupil and an amber iris, the pupil on the side she's looking. No glint: on the dim night colours
    // a white dot glows. Shut, it's a line; wide, all pupil.
    const across = u === 3 || u === 8
    const down = v === 3
    if (eye === 'wide') return 'E'
    if (eye === 'shut') return down ? 'E' : 'W'
    const pupil = eye === 'left' ? !across : eye === 'right' ? across : eye === 'up' ? !down : down
    return pupil ? 'E' : 'I'
  }
  if (v <= 0) return u <= 4 ? 'K' : u === 5 ? 'W' : 'O'
  if (v === 1 && (u <= 2 || u >= 8)) return u <= 2 ? 'K' : 'O'
  if (v === 4 && u === 5) return 'P'
  if (v === 4 && (u === 1 || u === 9)) return 'p'
  if (v === 5 && (u === 4 || u === 6)) return 'w'
  return 'W'
}
// Her head as [column, row, ink] from its top left corner, ears included.
function head({ fx, fy, eye }: Look) {
  const dots: [number, number, string][] = []
  EARS.forEach((line, r) => [...line].forEach((ink, c) => ink !== '.' && dots.push([c, r, ink])))
  SKULL.forEach((line, r) =>
    [...line].forEach((on, c) => on === '#' && dots.push([c, r + EARS.length, face(c - fx, r - fy, eye)])),
  )
  return dots
}

// Her body, as ellipses [centre x, centre y, across, down]: belly, chest, haunch, shoulder, neck.
const BODY: [number, number, number, number][] = [
  [19, 11.8, 9.4, 4.2],
  [11.6, 12, 4.6, 4.4],
  [25.6, 11, 5, 5],
  [13.4, 9.8, 3.4, 2.2],
  [9, 9.2, 3.2, 3.2],
]
const TAIL_ROOT: P = [29.5, 10]

function draw({ legs, bob: B = 0, tail = [[35.5, 8], [33, 0.5]], look, right = false, tilt = 0, up = 0, lift = 0, drop = 0, nod = [0, 0] }: Pose) {
  // turning her: a point on her as drawn level, to where it ends up, and back
  const a = (tilt * Math.PI) / 180
  const turn = ([x, y]: P, by = a): P => [
    HIPS[0] + (x - HIPS[0]) * Math.cos(by) - (y - HIPS[1]) * Math.sin(by),
    HIPS[1] + (x - HIPS[0]) * Math.sin(by) + (y - HIPS[1]) * Math.cos(by),
  ]
  const body = (x: number, y: number) => BODY.some(([cx, cy, rx, ry]) => inEll(x, y, cx, cy + B, rx, ry))
  const [rx, ry] = turn([TAIL_ROOT[0], TAIL_ROOT[1] + B])
  const spine = curve([rx, ry - up], tail[0], tail[1])
  const tailAt = (x: number, y: number) =>
    spine.findIndex(([qx, qy], i) => (x - qx) ** 2 + (y - qy) ** 2 <= (1.45 - (0.5 * i) / spine.length) ** 2)
  const leg = (x: number, y: number, near: boolean, over = false) =>
    legs.some(
      (l) =>
        l.near === near &&
        !!l.over === over &&
        (inSeg(x, y, l.hip, l.knee, 1.6, 1.25) || inSeg(x, y, l.knee, l.paw, 1.25, 1.1) || inEll(x, y, l.paw[0] - 0.3, l.paw[1], 1.5, 0.9)),
    )

  const g = Array.from({ length: H + lift + drop }, (_, row) =>
    Array.from({ length: W }, (_, col) => {
      const x = col + 0.5 - PX
      const y = row + 0.5 - PY - lift
      const [bx, by] = turn([x, y + up], -a) // the same spot on her before she was turned
      let ink = '.'
      if (leg(x, y, false)) ink = 'v' // her far legs, in shade
      const t = tailAt(x, y)
      if (t >= 0) ink = t > spine.length - 5 || (t >= 9 && t <= 11) ? 'K' : 'O' // ginger, ringed and tipped in black
      if (body(bx, by)) {
        // calico: a black saddle, ginger over the shoulders, back and haunch, cream below, shade along the belly
        if (by > 13.8 + B) ink = 'w'
        else if (by < 10.2 + B && bx > 14 && bx < 21.5) ink = 'K'
        else if ((by < 11.5 + B && bx >= 21.5) || (by < 9.6 + B && bx > 10 && bx <= 14) || (bx > 27 && by < 13 + B)) ink = 'O'
        else ink = 'W'
      }
      if (leg(x, y, true)) {
        const paw = legs.some((l) => l.near && !l.over && inEll(x, y, l.paw[0] - 0.3, l.paw[1], 1.5, 0.9))
        ink = paw || (y >= 20.2 && y < 22) ? 'w' : 'W' // her near legs, paws in shade
      }
      return ink
    }),
  )
  // Facing right she's the same drawing mirrored, but her head goes on after, the right way round, so her black ear
  // and her ginger one don't swap sides when she turns.
  if (right) g.forEach((row) => row.reverse())
  // by default she's looking where she's going
  const at = look ?? { fx: right ? 1 : -1, fy: 0, eye: right ? 'right' : 'left' }
  // her head itself moves a dot with a hard turn, and a dot up or down as she looks up or down
  // where her head sits: on her neck, wherever her turned body has put it
  const [hx, hy] = turn([5.5, 6.5])
  const left = PX + Math.round(hx - 5.5 + nod[0]) + Math.trunc(at.fx / 2)
  const ox = right ? W - left - HEAD : left
  const oy = PY + lift + 1 + B + Math.round(hy - up - 6.5 + nod[1]) + at.fy
  for (const [c, r, ink] of head(at)) if (g[oy + r]?.[ox + c]) g[oy + r][ox + c] = ink
  // a paw up in front of her face goes on last, edged in shade so it shows against it
  if (legs.some((l) => l.over))
    g.forEach((row, r) =>
      row.forEach((_, c) => {
        const [x, y] = [(right ? W - 1 - c : c) + 0.5 - PX, r + 0.5 - PY - lift]
        if (leg(x, y, true, true)) row[c] = leg(x, y - 1, true, true) && leg(x, y + 1, true, true) ? 'W' : 'w'
      }),
    )
  return g.map((r) => r.join(''))
}

// A walk, the way cats walk: left hind, left fore, right hind, right fore, a quarter of a stride apart, each paw lifting
// as it swings forward. Her near (left) legs are in front, her far ones behind in shade. She rides a dot higher twice a
// stride, as each hind leg passes under her.
function walkLegs(t: number): Leg[] {
  return (
    [
      [true, 0, 26, false],
      [true, 0.25, 12, true],
      [false, 0.5, 24.5, false],
      [false, 0.75, 13.5, true],
    ] as const
  ).map(([near, phase, hipX, front]) => {
    const s = 2 * Math.PI * (t + phase)
    const pawX = (front ? hipX - 1 : hipX + 1) - 2.6 * Math.sin(s)
    const pawY = 20.3 - Math.max(0, Math.cos(s)) ** 1.5 * 1.6
    const hip: P = [hipX, 13.5]
    const knee: P = front ? [(hipX + pawX) / 2 + 0.6, (13.5 + pawY) / 2] : [(hipX + pawX) / 2 + 1.6, (13.5 + pawY) / 2 + 0.8]
    return { near, hip, knee, paw: [pawX, pawY] }
  })
}

// Her tail swinging through four positions: over towards her head, up, back, up.
const WAGS: [P, P][] = [
  [
    [35, 9],
    [31.5, 1],
  ],
  [
    [35.5, 8],
    [33, 0.5],
  ],
  [
    [35.5, 7],
    [34.5, 1],
  ],
  [
    [35.5, 8],
    [33, 0.5],
  ],
]

const STEPS = 8 // frames to a stride
export const STEP = 8.4 // px she covers in one frame of it, at which her planted paws stay put on the ground

// Every pose comes facing either way (`right`) and, where she might be watching something, looking at it (`look`).
// Each is drawn once and kept, so the same pose is the same array and nothing redraws for it.
const cache = new Map<string, string[]>()
const memo = (key: unknown[], make: () => string[]) => {
  const k = JSON.stringify(key)
  return cache.get(k) ?? cache.set(k, make()).get(k)!
}

export const walking = (step: number, wag: number, right = false, look?: Look) =>
  memo(['walk', step % STEPS, wag % 4, right, look], () =>
    draw({ legs: walkLegs((step % STEPS) / STEPS), bob: step % 4 === 0 ? -1 : 0, tail: WAGS[wag % 4], right, look }),
  )

// Standing still: each paw straight under its hip. Her tail keeps going.
const stood: Leg[] = walkLegs(0).map((l) => {
  const out = l.hip[0] > 20 ? 1 : -1
  return { ...l, knee: [l.hip[0] + out * 0.6, 17], paw: [l.hip[0] + out, 20.3] }
})
export const standing = (wag: number, right = false, look?: Look) =>
  memo(['stand', wag % 4, right, look], () => draw({ legs: stood, tail: WAGS[wag % 4], right, look }))

// Gathering herself: low, legs folded under, tail down.
export const crouch = (right = false, look?: Look) =>
  memo(['crouch', right, look], () =>
    draw({
      right,
      look,
      bob: 2,
      tail: [
        [36, 14],
        [35, 18],
      ],
      legs: [
        { near: true, hip: [12, 15.5], knee: [10, 18], paw: [11, 20.3] },
        { near: false, hip: [13.5, 15.5], knee: [12, 18], paw: [13, 20.3] },
        { near: true, hip: [26, 15.5], knee: [30, 18.5], paw: [26, 20.3] },
        { near: false, hip: [24.5, 15.5], knee: [28.5, 18.5], paw: [24.5, 20.3] },
      ],
    }),
  )

// Jumping. Like `Hold`, everything about her that moves is one row of numbers and she can be anywhere between two of them, so a
// jump is one body going through it: how far she's tipped nose-up, how far her body is off where it stands, her head, her
// four paws (near front, far front, near back, far back) and the two points her tail bends through. Her legs bend to put the
// paws where they are, elbows and hocks behind, and give up to a third more when she's at full stretch, from the shoulder.
export type Body = number[]
export const LEAP = {
  stand: [0, 0, 0, 0, 11, 20.3, 12.5, 20.3, 27, 20.3, 25.5, 20.3, 35.5, 8, 33, 0.5],
  // gathered: down on her haunches, weight at the back, tail down
  gather: [4, -3, 0, 0, 10.5, 20.3, 12.5, 20.3, 26.5, 20.3, 24.5, 20.3, 36, 13, 37, 17],
  // straight up: her back legs drive, her front comes off the ground, and she's long from toes to paws
  push: [46, 1, 1, 2, 10, 9, 12, 10, 26, 20.3, 24.5, 20.3, 35, 19, 37, 14],
  stretch: [74, 5, 2, 4, 13, -10, 16, -9, 25, 20.3, 23.5, 20.3, 32, 20, 35, 15],
  rise: [72, 5, 2, 4, 13, -10, 16, -9, 26, 21.4, 24, 21.6, 32, 19, 34, 21],
  top: [66, 5, 2, 4, 13, -10, 16, -9, 23.5, 18.5, 21.5, 18, 34, 14, 37, 10],
  // coming down, back feet first, then her front, and her legs take it
  fall: [48, 3, 0.5, 2, 7, 7, 9.5, 8.5, 26, 20.8, 24, 21, 35, 9, 37, 3],
  touch: [30, 0, 0, 0.5, 6.5, 14, 9, 15.5, 26.5, 20.3, 24.5, 20.3, 36, 9, 38, 4],
  land: [-5, -3, 0, 1, 9.5, 20.3, 11.5, 20.3, 26.5, 20.3, 24.5, 20.3, 36, 8, 37, 2],
  // off the end of the box: driving forward, stretched out long, then under herself again as she starts to drop
  launch: [20, 0.5, 0, 0, 5, 14, 7, 15, 30, 20.3, 28.5, 20.3, 36, 12, 38, 10],
  long: [12, 2, 0, 0, 2.5, 11, 4.5, 13, 33.5, 18.5, 32, 20, 36, 10, 38, 9],
  drop: [-8, 1, 0, 0.5, 6, 18.5, 9, 20.5, 31, 19.5, 28, 20.8, 35, 4, 33, 0],
} satisfies Record<string, Body>
const bend = ([ax, ay]: P, [px, py]: P, upper: number, lower: number): { knee: P; paw: P } => {
  const far = Math.hypot(px - ax, py - ay) || 0.01
  const give = Math.max(1, Math.min(1.32, far / (upper + lower - 0.3)))
  const [u, l] = [upper * give, lower * give]
  const d = Math.max(Math.abs(u - l) + 1.4, Math.min(u + l - 0.3, far))
  const aim = Math.atan2(py - ay, px - ax)
  const by = aim - Math.acos((u ** 2 + d ** 2 - l ** 2) / (2 * u * d))
  return { knee: [ax + u * Math.cos(by), ay + u * Math.sin(by)], paw: [ax + d * Math.cos(aim), ay + d * Math.sin(aim)] }
}
export const jumping = ([tilt, up, headX, headY, ...at]: Body, right = false, look?: Look) => {
  const a = (tilt * Math.PI) / 180
  const from = (x: number, y: number): P => [
    HIPS[0] + (x - HIPS[0]) * Math.cos(a) - (y - HIPS[1]) * Math.sin(a),
    HIPS[1] + (x - HIPS[0]) * Math.sin(a) + (y - HIPS[1]) * Math.cos(a) - up,
  ]
  const leg = (n: number, near: boolean, x: number, upper: number, lower: number): Leg => {
    const hip = from(x, 13)
    return { near, hip, ...bend(hip, [at[n], at[n + 1]], upper, lower) }
  }
  return draw({
    right,
    look,
    tilt,
    up,
    lift: 18,
    nod: [headX, headY],
    tail: [
      [at[8], at[9]],
      [at[10], at[11]],
    ],
    legs: [leg(2, false, 13.4, 4.4, 5), leg(0, true, 11.9, 4.4, 5), leg(6, false, 24.4, 4.6, 5.2), leg(4, true, 25.8, 4.6, 5.2)],
  })
}

// Playing with something she can get a paw to. Everything about how she holds herself that moves is one row of numbers, so
// she can be anywhere between two of them (Cat.tsx eases from one to the next) and her whole body goes into it: her two
// front paws, in model units as if she faced left, how low her chest is, how far she's tipped back, and her head. Her front
// legs bend to put the paws there, a shoulder, an elbow behind it and a forearm, and the shoulders go where her chest goes.
// They're never asked to reach far: what she's after is brought in under her chin by her stepping up to it.
export type Play = 'ground' | 'edge' | 'face'
export type Hold = [x: number, y: number, farX: number, farY: number, bob: number, tilt: number, headX: number, headY: number]
export const DROP = 5 // rows below the ground for a paw to hang in
export const EASY: Record<Play, number> = { ground: 7, edge: 8.5, face: 3 } // how far in from the end of her she's best placed to get at it
// how she waits, each way: crouched over it, down on her chest at the ledge, or on her feet
export const READY: Record<Play, Hold> = {
  ground: [10.6, 20.3, 12.8, 20.3, 2.5, -6, 0, 1.5],
  edge: [10.2, 20.3, 12.4, 20.3, 3.5, -10, 0, 1.5],
  face: [11.2, 20.3, 12.8, 20.3, 0, 2, 0, 0],
}
const UPPER = 4.4
const FORE = 5
function foreleg([sx, sy]: P, [px, py]: P): { knee: P; paw: P } {
  const far = Math.hypot(px - sx, py - sy) || 0.01
  const d = Math.max(FORE - UPPER + 1.4, Math.min(UPPER + FORE - 0.3, far))
  const aim = Math.atan2(py - sy, px - sx)
  const bend = Math.acos((UPPER ** 2 + d ** 2 - FORE ** 2) / (2 * UPPER * d))
  return {
    knee: [sx + UPPER * Math.cos(aim - bend), Math.min(19, sy + UPPER * Math.sin(aim - bend))], // an elbow rests on the floor, not in it
    paw: [sx + d * Math.cos(aim), sy + d * Math.sin(aim)],
  }
}
const HIND: Record<'low' | 'up', Leg[]> = {
  low: [
    { near: true, hip: [26, 15], knee: [30, 18.2], paw: [26, 20.3] },
    { near: false, hip: [24.5, 15], knee: [28.5, 18.2], paw: [24.2, 20.3] },
  ],
  up: stood.filter((l) => l.hip[0] > 20),
}
export const play = (how: Play, [x, y, farX, farY, bob, tilt, headX, headY]: Hold, wag: number, right = false, look?: Look) => {
  const a = (tilt * Math.PI) / 180
  const from = (sx: number, sy: number): P => [
    HIPS[0] + (sx - HIPS[0]) * Math.cos(a) - (sy + bob - HIPS[1]) * Math.sin(a),
    HIPS[1] + (sx - HIPS[0]) * Math.sin(a) + (sy + bob - HIPS[1]) * Math.cos(a),
  ]
  const [near, far] = [from(11.6, 12.8), from(13.2, 12.8)]
  const leg = foreleg(near, [x, y])
  const pose = draw({
    right,
    look,
    bob: Math.round(bob),
    tilt,
    drop: DROP,
    nod: [headX, headY],
    tail: WAGS[wag % 4],
    legs: [
      { near: true, over: how === 'face' && leg.paw[1] < 15, hip: near, ...leg },
      { near: false, hip: far, ...foreleg(far, [farX, farY]) },
      ...HIND[how === 'face' ? 'up' : 'low'],
    ],
  })
  hanging.add(pose)
  return pose
}
export const hanging = new WeakSet<string[]>() // the poses with those rows, which are drawn that much lower to keep her feet where they were

// Rolling over, from the curl she sleeps in onto her back, for when she's been petted enough. Nothing is swapped for
// anything: she's a tube of cat lying along the floor, head to the right, and she turns. Each dot of her is a place round that
// tube, so as she goes her ginger and black slide down behind and her cream belly comes up from the floor, across the front
// of her and round to the top, and her legs come round with it, pointing at you half way and folded over her at the end. She goes the way
// cats do, twisting: head first, then her shoulders, and her hips last. `t` is how far she's got, 0 to 1, and `kick` how far
// round her back feet are, if they're going. She does it either way round, and it's how she lands when she falls, too.
const LONG = 40 // dots across
const TALL = 19
const FLOOR = TALL
const smooth = (t: number) => {
  const c = Math.max(0, Math.min(1, t))
  return c * c * (3 - 2 * c)
}
export const ROLLED = 24 // drawings in it
export const rolling = (t: number, kick = -1, right = true) =>
  memo(['roll', Math.round(t * ROLLED), kick, right], () => {
    const end = 30.5 // where her body stops, under her chin
    const back = 10.5 - 4.5 * smooth(t) // she uncurls as she goes, so she's longer on her back
    const turned = (x: number) => Math.PI * smooth(t * 1.45 - 0.45 * (1 - (x - back) / (end - back))) // her hips lag
    const thick = (x: number) => {
      const u = (x - back) / (end - back)
      return u < 0 || u > 1 ? 0 : 4.6 * (1 - Math.abs(2 * u - 1) ** 3.2) ** 0.5 * (1.02 - 0.16 * u)
    }
    const middle = (x: number) => FLOOR - 0.4 - thick(x)
    const g = Array.from({ length: TALL }, () => Array<string>(LONG).fill('.'))
    const paint = (test: (x: number, y: number) => string | false | undefined) =>
      g.forEach((row, r) =>
        row.forEach((_, c) => {
          const ink = test(c + 0.5, r + 0.5)
          if (ink) row[c] = ink
        }),
      )
    // her legs: how far along her, how far round from the middle of her belly, and which way they fold
    const legs = (
      [
        [26.2, 0.38, 1, 0],
        [23.6, -0.38, 1, 0],
        [back + 6.6, 0.42, -1, 0],
        [back + 4, -0.42, -1, 0.5],
      ] as const
    ).map(([x, round, fold, phase]) => {
      const facing = Math.PI / 2 - turned(x) + round // down, then at you, then up
      const out = smooth(t * 1.5 - 0.3)
      const paddle = kick < 0 || fold > 0 ? 0 : Math.sin(2 * Math.PI * (kick / 8 + phase))
      const at = (r: number, along: number): P => [x + along, Math.min(FLOOR - 0.9, middle(x) + r * Math.sin(facing))]
      const root = thick(x) * 0.7
      const long = 1 + 2.8 * out + paddle * 0.9
      return {
        front: Math.cos(facing) > -0.15,
        near: round > 0,
        hip: at(root, 0),
        knee: at(root + long, fold * -0.9 * out + paddle * 1.6),
        paw: at(root + long + (0.6 + 1.7 * out) * (1 + paddle * 0.5), fold * 1.9 * out + paddle * 2.6),
      }
    })
    const leg = (l: (typeof legs)[number]) => (x: number, y: number) =>
      inEll(x, y, l.paw[0], l.paw[1], 1.5, 1.2) ? 'w' : (inSeg(x, y, l.hip, l.knee, 1.7, 1.35) || inSeg(x, y, l.knee, l.paw, 1.35, 1.2)) && (l.near ? 'W' : 'v')
    // her tail, out from under her along the floor
    const tail = curve([back + 2, FLOOR - 2.2], [back - 2.5 * smooth(t), FLOOR - 0.6], [back + 6 - 10.5 * smooth(t), FLOOR - 1 - 2.2 * smooth(t)])
    paint((x, y) => {
      const n = tail.findIndex(([qx, qy]) => (x - qx) ** 2 + (y - qy) ** 2 <= 1.3)
      return n >= 0 && (n > 19 || (n > 8 && n < 12) ? 'K' : 'O')
    })
    legs.filter((l) => !l.front).forEach((l) => paint(leg(l)))
    paint((x, y) => {
      const r = thick(x)
      const v = r && (y - middle(x)) / r
      if (!r || Math.abs(v) > 1) return
      const spot = Math.asin(v) - (Math.PI / 2 - turned(x)) // how far round from the middle of her belly
      const along = (x - back) / (end - back)
      const patch = Math.cos(spot) < (along < 0.36 ? -0.12 : -0.3) + 0.1 * Math.sin(x * 1.7)
      if (patch && along < 0.92) return along > 0.2 && along < 0.48 ? 'K' : 'O'
      return v > 0.62 ? 'w' : 'W'
    })
    legs.filter((l) => l.front).forEach((l) => paint(leg(l)))
    // her head, tipping right over with the rest of her, chin up. It's turned dot by dot about its middle.
    // Facing left her body is the same drawing mirrored, but not her face, so her ears don't swap.
    if (!right) g.forEach((row) => row.reverse())
    const spin = turned(end) * (right ? 0.999 : -0.999)
    const [cx, cy] = [right ? 33.6 : LONG - 33.6, FLOOR - 4.6 - 1.4 * Math.abs(Math.sin(spin))]
    const face = new Map(head({ fx: 0, fy: 0, eye: 'shut' }).map(([c, r, ink]) => [`${c},${r}`, ink]))
    paint((x, y) => {
      const [dx, dy] = [x - cx, y - cy]
      const c = Math.floor(5.5 + dx * Math.cos(spin) + dy * Math.sin(spin))
      const r = Math.floor(5 - dx * Math.sin(spin) + dy * Math.cos(spin))
      return face.get(`${c},${r}`)
    })
    return g.map((row) => row.join(''))
  })
