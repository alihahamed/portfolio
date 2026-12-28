// The shell every labelled section shares: a hairline across the whole screen at its top, a square node where that
// line crosses each rail, the label tucked up under that line, then the content. 24px in from the rails (16px on
// phones), 24px above the label and 48px below the content.

const NODE = 'absolute -top-0.5 size-[5px] bg-fg' // 5px, so it centres on the 1px lines

// A tooltip below whatever it's in (that element needs `group relative`), hanging from a dot like the frame's corner
// nodes. It's the page turned inside out, light on dark by day and dark on light at night, so it stands off the page.
// It grows a touch from where it hangs as it fades in, quickly and easing out, so it feels attached to its icon.
export const TIP =
  'pointer-events-none absolute top-full left-1/2 z-20 mt-1 flex origin-top -translate-x-1/2 scale-[0.97] flex-col items-center opacity-0 transition-[opacity,scale] duration-[125ms] ease-soft group-hover:scale-100 group-hover:opacity-100 group-focus-visible:scale-100 group-focus-visible:opacity-100'

// Room for a finger round a small link or button, without it looking any bigger or moving anything. What it's on has to be
// `relative` (or positioned some other way).
export const HIT = 'before:absolute before:-inset-x-2 before:-inset-y-3'

// `end` is the space under the content, 48px unless the content already ends in some of its own.
export default function Section({
  id,
  label,
  end = 'pb-12',
  children,
}: {
  id: string
  label: string
  end?: string
  children: React.ReactNode
}) {
  return (
    <section id={id} aria-labelledby={`${id}-label`} className={`relative px-4 pt-6 sm:px-6 ${end}`}>
      <span aria-hidden="true" className="absolute top-0 left-1/2 h-px w-screen -translate-x-1/2 bg-line" />
      <span aria-hidden="true" className={`${NODE} -left-[3px]`} />
      <span aria-hidden="true" className={`${NODE} -right-[3px]`} />
      <h2
        id={`${id}-label`}
        data-why="every section is laid out the same way: 24px in from the rails, 24px from the line down to its label and again to what's under it, and 48px at the bottom."
        className="text-label text-muted lowercase"
      >
        {label}
      </h2>
      <div className="mt-6">{children}</div>
    </section>
  )
}

// One fact in a list of them (a `ul`): what it is on the left, in a column the same width in every row, and the fact on
// the right, with a hairline between one row and the next.
export function Fact({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <li className="grid grid-cols-[5.5rem_1fr] gap-x-4 border-t border-line py-3 text-small first:border-0">
      <span className="text-label leading-5 text-muted lowercase">{label}</span>
      <div className="min-w-0 text-balance">{children}</div>
    </li>
  )
}

// A picture in the sky's dots, 3px on a 4px grid, drawn as rows of characters. `inks` says what colour each character
// is (as a fill class); by default '#' is a dot in the text colour and anything else a gap. A `solid` one has the page's
// colour behind its dots and a little way round them, so what it passes in front of doesn't show through the gaps.
export function Dots({
  art,
  inks = { '#': 'fill-current' },
  solid = false,
  className = '',
}: {
  art: string[]
  inks?: Record<string, string>
  solid?: boolean
  className?: string
}) {
  return (
    <svg aria-hidden="true" width={art[0].length * 4} height={art.length * 4} className={`shrink-0 ${className}`}>
      {solid && (
        <path
          className="fill-bg"
          d={art
            .flatMap((row, y) => [...row].map((dot, x) => (inks[dot] ? `M${x * 4 - 2} ${y * 4 - 2}h7v7h-7z` : '')))
            .join('')}
        />
      )}
      {art.flatMap((row, y) =>
        [...row].map((dot, x) =>
          inks[dot] ? <rect key={`${x}-${y}`} x={x * 4} y={y * 4} width="3" height="3" className={inks[dot]} /> : null,
        ),
      )}
    </svg>
  )
}

// A stand-in for a part that hasn't been designed yet: a hatched box that says what goes there.
export function Placeholder({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return (
    <div
      className={`grid place-items-center border border-line bg-[repeating-linear-gradient(135deg,var(--color-line)_0_1px,transparent_1px_6px)] text-center text-label text-muted lowercase ${className}`}
    >
      {children}
    </div>
  )
}
