// One centred column, 768px wide, framed like a sheet: down each side runs a band between two hairline rails, filled
// with the sky's own dots (3px on a 4px grid, drawn by ruling page-coloured gaps over a tint). Every page is one of
// these, and its sections run top to bottom in it.
export const DOTS =
  'pointer-events-none absolute border-line bg-line bg-[linear-gradient(to_right,var(--bg)_1px,transparent_1px),linear-gradient(var(--bg)_1px,transparent_1px)] bg-[length:4px_4px]'
const BAND = `${DOTS} inset-y-0 w-3 sm:w-8`

export default function Sheet({ children }: { children: React.ReactNode }) {
  return (
    <main className="relative mx-auto max-w-[calc(var(--container-frame)+1.5rem)] border-x border-line px-3 sm:max-w-[calc(var(--container-frame)+4rem)] sm:px-8">
      <span aria-hidden="true" className={`${BAND} left-0 border-r`} />
      <span aria-hidden="true" className={`${BAND} right-0 border-l`} />
      {children}
    </main>
  )
}
