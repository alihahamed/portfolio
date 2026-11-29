// The awake cat. Her body is drawn from shapes rather than typed out dot by dot: a few ellipses (chest, belly, haunch,
// shoulder, neck), a curve for a tail and two-part legs, in model units of one dot, facing left, with the ground at
// the bottom. Each dot is coloured by what it falls in (far legs in shade, then tail, body, near legs, each over the
// last) and where on her it is, which is where her calico patches are. Her head goes on after and is its own moving
// part (see `head`). The result is rows of ink letters for `Dots`. Every pose is the same drawing with her legs, tail,
// height and head changed, so walking, crouching, leaping and falling all stay the same cat.

type P = [number, number]
type Leg = { near: boolean; hip: P; knee: P; paw: P }
// Where she's looking: how far her face has turned across her head (`fx` -2 to 2, `fy` -1 to 1) and what her eyes
// are doing.
export type Look = { fx: number; fy: number; eye: 'left' | 'right' | 'up' | 'down' | 'shut' | 'wide' }
// `tilt` turns her body nose-up by that many degrees about her hips, for rearing up; `lift` is the rows of room it
// needs above her. Legs and tail are given where they end up, not turned with her.
type Pose = {
  legs: Leg[]
  bob?: number
  tail?: [P, P]
  look?: Look
  only?: 'body' | 'head'
  right?: boolean
  tilt?: number
  lift?: number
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

function draw({ legs, bob: B = 0, tail = [[35.5, 8], [33, 0.5]], look, only, right = false, tilt = 0, lift = 0 }: Pose) {
  // turning her: a point on her as drawn level, to where it ends up, and back
  const a = (tilt * Math.PI) / 180
  const turn = ([x, y]: P, by = a): P => [
    HIPS[0] + (x - HIPS[0]) * Math.cos(by) - (y - HIPS[1]) * Math.sin(by),
    HIPS[1] + (x - HIPS[0]) * Math.sin(by) + (y - HIPS[1]) * Math.cos(by),
  ]
  const body = (x: number, y: number) => BODY.some(([cx, cy, rx, ry]) => inEll(x, y, cx, cy + B, rx, ry))
  const spine = curve([TAIL_ROOT[0], TAIL_ROOT[1] + B], tail[0], tail[1])
  const tailAt = (x: number, y: number) =>
    spine.findIndex(([qx, qy], i) => (x - qx) ** 2 + (y - qy) ** 2 <= (1.45 - (0.5 * i) / spine.length) ** 2)
  const leg = (x: number, y: number, near: boolean) =>
    legs.some(
      (l) =>
        l.near === near &&
        (inSeg(x, y, l.hip, l.knee, 1.6, 1.25) ||
          inSeg(x, y, l.knee, l.paw, 1.25, 1.1) ||
          inEll(x, y, l.paw[0] - 0.3, l.paw[1], 1.5, 0.9)),
    )

  const g = Array.from({ length: H + lift }, (_, row) =>
    Array.from({ length: W }, (_, col) => {
      const x = col + 0.5 - PX
      const y = row + 0.5 - PY - lift
      const [bx, by] = turn([x, y], -a) // the same spot on her before she was turned
      let ink = '.'
      if (only === 'head') return ink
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
      if (leg(x, y, true)) ink = y < 20.2 ? 'W' : 'w' // her near legs, paws in shade
      return ink
    }),
  )
  // Facing right she's the same drawing mirrored, but her head goes on after, the right way round, so her black ear
  // and her ginger one don't swap sides when she turns.
  if (right) g.forEach((row) => row.reverse())
  if (only !== 'body') {
    // by default she's looking where she's going
    const at = look ?? { fx: right ? 1 : -1, fy: 0, eye: right ? 'right' : 'left' }
    // her head itself moves a dot with a hard turn, and a dot up or down as she looks up or down
    // where her head sits: on her neck, wherever her turned body has put it
    const [hx, hy] = turn([5.5, 6.5])
    const left = PX + Math.round(hx - 5.5) + Math.trunc(at.fx / 2)
    const ox = right ? W - left - HEAD : left
    const oy = PY + lift + 1 + B + Math.round(hy - 6.5) + at.fy
    for (const [c, r, ink] of head(at)) if (g[oy + r]?.[ox + c]) g[oy + r][ox + c] = ink
  }
  return g.map((r) => r.join(''))
}

const trim = (rows: string[]) => {
  const used = rows.map((r) => /[^.]/.test(r))
  return rows.slice(used.indexOf(true), used.lastIndexOf(true) + 1)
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

// In the air, stretched out long: front legs reaching for what she's after, back legs trailing from the push.
export const leap = (right = false, look?: Look) =>
  memo(['leap', right, look], () =>
    draw({
      right,
      look,
      tail: [
        [36, 10],
        [35.5, 4],
      ],
      legs: [
        { near: true, hip: [12, 13.5], knee: [8, 15], paw: [3.5, 15.5] },
        { near: false, hip: [13.5, 13.5], knee: [10, 16], paw: [5.5, 17] },
        { near: true, hip: [26, 13.5], knee: [30, 15.5], paw: [34, 17.5] },
        { near: false, hip: [24.5, 13.5], knee: [28.5, 16.5], paw: [32.5, 19] },
      ],
    }),
  )

// Rearing up after something above her, the way cats go straight up: her body turned almost upright on her back legs,
// her head the right way up looking at it, and her front paws stretched up past her head to get at it, swatting, one
// then the other (`swat` 0 or 1).
export const reach = (right = false, swat = 0) =>
  memo(['reach', right, swat], () =>
    draw({
      right,
      tilt: 80,
      lift: 17,
      look: { fx: -1, fy: -1, eye: 'up' },
      tail: [
        [34, 22],
        [33, 12],
      ],
      legs: [
        { near: false, hip: [19.5, 1.5], knee: swat ? [16.5, -4.5] : [16, -4], paw: swat ? [16, -11.5] : [13.5, -10] },
        { near: true, hip: [18.5, 2], knee: swat ? [14.5, -3.5] : [16, -5], paw: swat ? [12, -9.5] : [15.5, -12.5] },
        { near: false, hip: [22.5, 16], knee: [26, 18.5], paw: [23, 20.3] },
        { near: true, hip: [21, 16], knee: [24.5, 18.5], paw: [20.5, 20.3] },
      ],
    }),
  )

// Not going to make it: eyes wide, looking down, every leg out.
export const flail = (right = false) =>
  memo(['flail', right], () =>
    draw({
      right,
      look: { fx: 0, fy: 1, eye: 'wide' },
      tail: [
        [34, 4],
        [31, 1],
      ],
      legs: [
        { near: true, hip: [12, 13.5], knee: [8, 16], paw: [5.5, 19.5] },
        { near: false, hip: [13.5, 13.5], knee: [14, 17], paw: [15, 20] },
        { near: true, hip: [26, 13.5], knee: [30, 16], paw: [33.5, 18.5] },
        { near: false, hip: [24.5, 13.5], knee: [23.5, 17], paw: [22, 20] },
      ],
    }),
  )

// Landed: on her back, legs in the air, tail out flat along the ground, and her head the right way up resting on the
// ground at the end of her, eyes shut. The body upside down and the head upright, each standing on the same floor,
// with two dots between them so they read apart. Her head is at the end she was facing.
export const fallen = (right = false) =>
  memo(['fallen', right], () => {
    const back = trim(
      draw({
        right,
        legs: stood,
        only: 'body',
        tail: [
          [33, 13],
          [35.5, 12.5],
        ],
      }),
    ).reverse()
    const shut = trim(draw({ legs: [], only: 'head', look: { fx: 0, fy: 0, eye: 'shut' } })).map((r) => r.slice(PX, PX + HEAD))
    const rows = Math.max(back.length, shut.length)
    return Array.from({ length: rows }, (_, i) => {
      const b = back[i - (rows - back.length)] ?? '.'.repeat(W)
      const body = right ? b + '..' : '..' + b
      const f = shut[i - (rows - shut.length)] ?? ''
      const at = right ? body.length - HEAD : 0
      return [...body].map((ink, x) => (f[x - at] && f[x - at] !== '.' ? f[x - at] : ink)).join('')
    })
  })
