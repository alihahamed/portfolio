'use client'

import { useEffect, useState } from 'react'

// Inspect mode, switched on from the dock: the page as it's built. A faint 4px grid lies over it, lined up with the
// frame, and whatever's under the pointer is outlined in the pen blue with its padding shaded. Lines run out from it
// to what's next to it, or to the inside edge of what it sits in where nothing is, each marked with how far: the
// spacing that was chosen. Gaps wider than 64px are left unmarked, since past that it's layout (space that's taken up
// by whatever's left over) rather than spacing, and something centred says so instead of showing two equal numbers.
// A tag gives its size and, for text, its type, and in a few places a note says why it's spaced the way it is (the
// `data-why` on it or just above it). Esc or the switch turns it off. Only where there's a pointer to hover with.

type Rect = { top: number; left: number; width: number; height: number }
type Line = { gap: number; line: Rect }
type Seen = {
  box: Rect
  pad: number[] // top, right, bottom, left
  lines: Line[]
  tag: string
  why: string | null
  grid: [number, number] // where the 4px grid starts, so it lines up with the page
}

const rect = (r: DOMRect): Rect => ({ top: r.top, left: r.left, width: r.width, height: r.height })
const px = (n: number) => Math.round(n)
const SPACING = 64 // the widest gap that's still spacing

// The gaps on each side of an element: to the nearest thing beside it in the same container, or to the container's
// inside edge if there's nothing that side.
function measure(el: Element, box: DOMRect) {
  const holder = el.parentElement
  if (!holder || holder === document.body) return { lines: [], centred: [] as string[] }
  const h = holder.getBoundingClientRect()
  const css = getComputedStyle(holder)
  const edge = (side: string) => parseFloat(css.getPropertyValue(`padding-${side}`)) + parseFloat(css.getPropertyValue(`border-${side}-width`))
  const inner = { top: h.top + edge('top'), right: h.right - edge('right'), bottom: h.bottom - edge('bottom'), left: h.left + edge('left') }
  // what's beside it in the flow: not itself, nothing laid on top (absolute or fixed), nothing empty
  const near = [...holder.children]
    .filter((s) => s !== el && !['absolute', 'fixed'].includes(getComputedStyle(s).position))
    .map((s) => s.getBoundingClientRect())
    .filter((r) => r.width && r.height)
  const across = near.filter((r) => r.top < box.bottom && r.bottom > box.top) // level with it
  const above = near.filter((r) => r.left < box.right && r.right > box.left) // in line with it
  const left = Math.max(-Infinity, ...across.filter((r) => r.right <= box.left + 0.5).map((r) => r.right))
  const right = Math.min(Infinity, ...across.filter((r) => r.left >= box.right - 0.5).map((r) => r.left))
  const up = Math.max(-Infinity, ...above.filter((r) => r.bottom <= box.top + 0.5).map((r) => r.bottom))
  const down = Math.min(Infinity, ...above.filter((r) => r.top >= box.bottom - 0.5).map((r) => r.top))
  const to = {
    left: { at: Number.isFinite(left) ? left : inner.left, kin: Number.isFinite(left) },
    right: { at: Number.isFinite(right) ? right : inner.right, kin: Number.isFinite(right) },
    top: { at: Number.isFinite(up) ? up : inner.top, kin: Number.isFinite(up) },
    bottom: { at: Number.isFinite(down) ? down : inner.bottom, kin: Number.isFinite(down) },
  }
  const gaps = { left: box.left - to.left.at, right: to.right.at - box.right, top: box.top - to.top.at, bottom: to.bottom.at - box.bottom }
  // sitting in the middle of its container with nothing either side: that's centred, not two measurements
  const level = (a: 'left' | 'top', b: 'right' | 'bottom') => !to[a].kin && !to[b].kin && gaps[a] >= 1 && Math.abs(gaps[a] - gaps[b]) <= 1
  const midX = box.left + box.width / 2
  const midY = box.top + box.height / 2
  const lines: Line[] = []
  if (!level('top', 'bottom')) {
    lines.push({ gap: gaps.top, line: { left: midX, top: to.top.at, width: 1, height: gaps.top } })
    lines.push({ gap: gaps.bottom, line: { left: midX, top: box.bottom, width: 1, height: gaps.bottom } })
  }
  if (!level('left', 'right')) {
    lines.push({ gap: gaps.left, line: { left: to.left.at, top: midY, width: gaps.left, height: 1 } })
    lines.push({ gap: gaps.right, line: { left: box.right, top: midY, width: gaps.right, height: 1 } })
  }
  return {
    lines: lines.filter(({ gap }) => px(gap) >= 1 && px(gap) <= SPACING),
    centred: [level('top', 'bottom') && 'centred top to bottom', level('left', 'right') && 'centred side to side'].filter(Boolean) as string[],
  }
}

// What to call it: the element and its size, and for text, its size and weight.
function describe(el: Element, w: number, h: number) {
  const name = `${el.tagName.toLowerCase()} ${px(w)} × ${px(h)}`
  const text = [...el.childNodes].some((n) => n.nodeType === Node.TEXT_NODE && n.textContent?.trim())
  if (!text) return name
  const css = getComputedStyle(el)
  return `${name} · ${parseFloat(css.fontSize)}px ${css.fontWeight}`
}

export function useInspect() {
  const [on, setOn] = useState(false)
  const [seen, setSeen] = useState<Seen | null>(null)

  useEffect(() => {
    if (!on) return
    const page = document.documentElement
    page.dataset.inspect = ''
    let target: Element | null = null
    const look = () => {
      if (!target?.isConnected) return setSeen(null)
      const box = target.getBoundingClientRect()
      const css = getComputedStyle(target)
      const frame = document.querySelector('main')?.getBoundingClientRect()
      const { lines, centred } = measure(target, box)
      // the note, if it or what it's directly in has one
      const noted = [target, target.parentElement, target.parentElement?.parentElement].find((el) => el instanceof HTMLElement && el.dataset.why)
      setSeen({
        box: rect(box),
        pad: ['top', 'right', 'bottom', 'left'].map((side) => parseFloat(css.getPropertyValue(`padding-${side}`)) || 0),
        lines,
        tag: [describe(target, box.width, box.height), ...centred].join(' · '),
        why: (noted as HTMLElement | undefined)?.dataset.why ?? null,
        grid: [frame?.left ?? 0, -scrollY],
      })
    }
    const hover = (e: PointerEvent) => {
      const el = e.target as Element
      // the dock is the tool, not the page; the parts of a drawing are one picture
      if (el.closest('nav[aria-label="Sections"]') || el === page || el === document.body) target = null
      else target = el instanceof SVGElement && el.ownerSVGElement ? el.ownerSVGElement : el
      look()
    }
    const done = (e: KeyboardEvent) => e.key === 'Escape' && setOn(false)
    addEventListener('pointermove', hover)
    addEventListener('scroll', look, { capture: true, passive: true })
    addEventListener('resize', look)
    addEventListener('keydown', done)
    return () => {
      delete page.dataset.inspect
      removeEventListener('pointermove', hover)
      removeEventListener('scroll', look, { capture: true })
      removeEventListener('resize', look)
      removeEventListener('keydown', done)
    }
  }, [on])

  return { on, toggle: () => setOn(!on), overlay: on ? <Overlay seen={seen} /> : null }
}

// A number on a line: the pen blue with the page's colour on it, small.
const LABEL = 'absolute bg-ink px-1 py-0.5 text-[10px] leading-none whitespace-nowrap text-bg tabular-nums'

function Overlay({ seen }: { seen: Seen | null }) {
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-40">
      <div
        className="absolute inset-0 bg-[linear-gradient(to_right,color-mix(in_srgb,var(--ink)_9%,transparent)_1px,transparent_1px),linear-gradient(color-mix(in_srgb,var(--ink)_9%,transparent)_1px,transparent_1px)] bg-[length:4px_4px]"
        style={seen ? { backgroundPosition: `${seen.grid[0]}px ${seen.grid[1]}px` } : undefined}
      />
      {seen && <Marks {...seen} />}
    </div>
  )
}

function Marks({ box, pad, lines, tag, why }: Seen) {
  const [t, r, b, l] = pad
  // the tag (and the note under it) goes below it, or above it if it's near the bottom of the screen
  const below = box.top + box.height + (why ? 96 : 24) < innerHeight
  return (
    <>
      {/* padding shaded: drawn as the box's own borders, each as wide as that side's padding */}
      <div className="absolute border-solid border-ink/15 outline-1 outline-ink" style={{ ...box, borderWidth: `${t}px ${r}px ${b}px ${l}px` }} />
      {lines.map(({ gap, line }, i) => (
        <div key={i} className="absolute bg-ink" style={line}>
          <span className={`${LABEL} top-1/2 left-1/2 -translate-1/2`}>{px(gap)}</span>
        </div>
      ))}
      <div
        className={`absolute flex max-w-64 gap-1 ${below ? 'flex-col' : 'flex-col-reverse'}`}
        style={below ? { left: box.left, top: box.top + box.height + 4 } : { left: box.left, bottom: innerHeight - box.top + 4 }}
      >
        <span className={`${LABEL} static self-start`}>{tag}</span>
        {/* why it's spaced like that, in the site's tooltip colours */}
        {why && <span className="bg-fg px-2 py-1.5 text-label text-bg">{why}</span>}
      </div>
    </>
  )
}
