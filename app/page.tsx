import Sky from '@/components/site/Sky'
import Intro from '@/components/site/Intro'
import Now from '@/components/site/Now'
import Experience from '@/components/site/Experience'
import Work from '@/components/site/Work'
import CaseStudy from '@/components/site/CaseStudy'
import Sheet, { DOTS } from '@/components/site/Sheet'
import Activity from '@/components/site/Activity'
import Desk from '@/components/site/Desk'
import SignOff from '@/components/site/SignOff'
import Dock from '@/components/site/Dock'
import { FallenCat } from '@/components/site/Cat'

// The front page: one sheet (Sheet.tsx) whose sections run top to bottom in this order, each designed on its own; the
// dock floats over the bottom of the screen. The sheet has no foot: the rails run off the bottom of the page, and so does
// the desk (Desk.tsx), the last thing on it, which carries the page's last line on its front. Nothing may hang below it
// (the fallen cat's note would, by 2px), so the column is clipped.
//
// On a phone the intro starts 64px up, over the bottom of the sky (see Sky.tsx), where the sky still covers the bands. So
// there the bands get a 64px top of their own, over the sky, with the frame's outer hairline, fading in from nothing.
const TOP = `${DOTS} top-[216px] h-16 w-[13px] border-x [mask-image:linear-gradient(transparent,#000)] sm:hidden`

export default function Home() {
  return (
    <div className="overflow-clip px-2 sm:px-4">
      <Sheet>
        <Sky />
        <span aria-hidden="true" className={`${TOP} -left-px`} />
        <span aria-hidden="true" className={`${TOP} -right-px`} />
        <Intro />
        <Now />
        <Experience />
        <Work />
        <CaseStudy />
        <Activity />
        <SignOff />
        <Desk />
        {/* Where the cat lands if she leaps off an end of the activity box after the pointer: just outside the pillar
            on that side, at the bottom of the page, straight down from where she jumped. On a phone there's no room
            out there, so on the desk, near its front edge, 16px in. */}
        <FallenCat side="left" className="absolute bottom-[100px] left-7 sm:right-full sm:bottom-0 sm:left-auto sm:mr-6" />
        <FallenCat side="right" className="absolute right-7 bottom-[100px] sm:right-auto sm:bottom-0 sm:left-full sm:ml-6" />
      </Sheet>
      <Dock />
    </div>
  )
}
