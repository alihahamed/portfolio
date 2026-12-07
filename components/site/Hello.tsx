import { FUR } from '@/components/site/Cat'
import { walking } from '@/components/site/cat-pose'

// The first thing on the page: before anything else is there, the cat walks on the spot in the middle of an empty sky
// for a second, then she's gone and the sky lifts (see `.lift` in globals.css, which times it all). She's the eight
// frames of her stride in a strip that jumps along a frame at a time behind a window one frame wide, in dots of 2px on
// a 3px grid: the window's mask cuts the gaps, so a run of one colour can be a single bar.
const CELL = 3
const FRAMES = Array.from({ length: 8 }, (_, n) => walking(n, n >> 1, true))
const WIDE = FRAMES[0][0].length
const TALL = FRAMES[0].length
const paths: Record<string, string> = {}
FRAMES.forEach((art, n) =>
  art.forEach((row, y) => {
    for (const run of row.matchAll(/([^.\s])\1*/g))
      if (FUR[run[1]]) paths[run[1]] = `${paths[run[1]] ?? ''}M${n * WIDE + run.index} ${y}h${run[0].length}v1h-${run[0].length}z`
  }),
)

export default function Hello() {
  return (
    <span aria-hidden="true" className="hello" style={{ width: WIDE * CELL, height: TALL * CELL, marginLeft: (-WIDE * CELL) / 2 }}>
      <svg viewBox={`0 0 ${WIDE * FRAMES.length} ${TALL}`} shapeRendering="crispEdges" style={{ width: WIDE * FRAMES.length * CELL, height: TALL * CELL }}>
        {Object.entries(paths).map(([ink, d]) => (
          <path key={ink} d={d} className={FUR[ink]} />
        ))}
      </svg>
    </span>
  )
}
