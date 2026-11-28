import Sky from '@/components/site/Sky'
import Intro from '@/components/site/Intro'
import Now from '@/components/site/Now'
import Work from '@/components/site/Work'
import Activity from '@/components/site/Activity'
import Toolbox from '@/components/site/Toolbox'
import SignOff from '@/components/site/SignOff'
import Dock from '@/components/site/Dock'
import { FallenCat } from '@/components/site/Cat'

// One centred column, 768px wide, framed like a sheet: down each side runs a band between two hairline rails, filled
// with the sky's own dots (3px on a 4px grid, drawn by ruling page-coloured gaps over a tint) so the display carries on
// down the page. The sections run top to bottom in this order, each designed on its own; the dock floats over the
// bottom of the screen. At the foot the two bands turn and run across as one, the floor of the sheet, with a node
// where each rail meets it; the footer sits under that, outside the frame.
const DOTS =
  'pointer-events-none absolute border-line bg-line bg-[linear-gradient(to_right,var(--color-bg)_1px,transparent_1px),linear-gradient(var(--color-bg)_1px,transparent_1px)] bg-[length:4px_4px]'
const BAND = `${DOTS} top-0 bottom-3 w-3 sm:bottom-8 sm:w-8`
const NODE = 'absolute bottom-[10px] size-[5px] bg-fg sm:bottom-[30px]' // 5px, centred on where the lines cross

export default function Home() {
  return (
    <div className="overflow-x-clip px-2 pb-24 sm:px-4">
      <main className="relative mx-auto max-w-[calc(var(--container-frame)+1.5rem)] border-x border-b border-line px-3 pb-3 sm:max-w-[calc(var(--container-frame)+4rem)] sm:px-8 sm:pb-8">
        <span aria-hidden="true" className={`${BAND} left-0 border-r`} />
        <span aria-hidden="true" className={`${BAND} right-0 border-l`} />
        <Sky />
        <Intro />
        <Now />
        <Work />
        <Activity />
        <Toolbox />
        <SignOff />
        <span aria-hidden="true" className={`${DOTS} inset-x-0 bottom-0 h-3 border-t sm:h-8`} />
        <span aria-hidden="true" className={`${NODE} left-[9px] sm:left-[29px]`} />
        <span aria-hidden="true" className={`${NODE} right-[9px] sm:right-[29px]`} />
        {/* Where the cat lands if she leaps off an end of the activity box after the pointer: just outside the pillar
            on that side, level with the foot of the frame, straight down from where she jumped. On a phone there's
            no room out there, so on the floor, 16px in. */}
        <FallenCat side="left" className="absolute bottom-3 left-7 sm:right-full sm:bottom-0 sm:left-auto sm:mr-6" />
        <FallenCat side="right" className="absolute right-7 bottom-3 sm:right-auto sm:bottom-0 sm:left-full sm:ml-6" />
      </main>
      <footer className="mx-auto flex max-w-[calc(var(--container-frame)+1.5rem)] justify-between px-7 pt-4 text-label text-muted lowercase sm:max-w-[calc(var(--container-frame)+4rem)] sm:px-14">
        <span>ali ahmed, 2026</span>
        <a href="#" className="transition-colors duration-150 hover:text-fg">
          back to top ↑
        </a>
      </footer>
      <Dock />
    </div>
  )
}
