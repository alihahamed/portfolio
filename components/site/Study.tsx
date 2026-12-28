import { Link } from 'next-transition-router'
import Cover from '@/components/site/Cover'
import Dock from '@/components/site/Dock'
import { FIELDS } from '@/components/site/field'
import { HIT } from '@/components/site/Section'
import Sheet from '@/components/site/Sheet'
import SignOff from '@/components/site/SignOff'

// The page of one case study, on the front page's sheet. It opens with a cover (Cover.tsx), then the name on the left and
// what it is on the right, so the top doesn't read as one more section. The pictures run from rail to rail (`WIDE`) and stand on the
// line that ends their section, and what Ali has to say about them is in the margins (Pen.tsx).
export const TEXT = 'max-w-lg text-body text-pretty'
export const WIDE = '-mx-4 mt-6 sm:-mx-6'

export default function Study({
  name,
  cover,
  intro,
  small,
  jumps,
  next,
  children,
}: {
  name: string
  cover: { mark: string; size: [number, number]; ink: string }
  intro: string
  small: string
  jumps: string[][]
  next: string
  children: React.ReactNode
}) {
  return (
    <div className="overflow-clip px-2 sm:px-4">
      <Sheet>
        <header className="relative">
          <Cover mark={cover.mark} size={cover.size} field={FIELDS[name]} />
          <Link
            href="/#case"
            className={`${HIT} absolute top-4 left-4 text-label lowercase opacity-80 transition-opacity duration-150 hover:opacity-100 sm:left-6`}
            style={{ color: cover.ink }}
          >
            ali ahmed
          </Link>
          <div className="grid gap-x-8 gap-y-4 px-4 pt-4 pb-12 sm:grid-cols-[1fr_24rem] sm:px-6">
            <h1 className="text-[2.75rem] leading-none font-medium tracking-[-0.04em]">{name}</h1>
            <div className="grid gap-3 sm:pt-2">
              <p className="text-body text-pretty">{intro}</p>
              <p className="text-small text-pretty text-muted">{small}</p>
            </div>
          </div>
        </header>
        {children}
        <SignOff />
        <p className="px-4 pb-28 text-small text-muted sm:px-6">
          there’s also{' '}
          <Link
            href={`/${next}`}
            className={`${HIT} relative text-fg underline decoration-line underline-offset-4 transition-colors duration-150 hover:decoration-fg`}
          >
            {next}
          </Link>
          , if you’ve got time.
        </p>
      </Sheet>
      <Dock links={[['Home', '/'], ...jumps, ['Say hi', '#hi']]} />
    </div>
  )
}
