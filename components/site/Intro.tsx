import Image from 'next/image'
import Clock from '@/components/site/Clock'
import Socials from '@/components/site/Socials'
import Vine from '@/components/site/Vine'

// Who this is: the portrait, the name, the role and where to find him on the left; his clock on the right. The vine
// stands on the line below and trails into the next section. On a phone it starts 64px up, over the sky's faded bottom
// (see Sky.tsx), with no line above it, so more of it is in the first screen without the sky losing any height. It's above the sky, which
// covers everything else until it has lifted (`.lift` in globals.css).

export default function Intro() {
  return (
    <section
      aria-labelledby="name"
      data-why="“design engineers” are legally required to use a4."
      className="relative z-40 -mt-16 flex flex-wrap items-start justify-between gap-x-8 gap-y-6 px-4 py-3 sm:mt-0 sm:px-6"
    >
      {/* The portrait is the big thing here and the name sits small beside it, low down, its last line level with the
          bottom of the photo. */}
      <div className="flex items-end gap-6 max-[389px]:gap-5 max-[344px]:gap-3">
        {/* The portrait sits in a porthole: an outer hairline ring, 160px across, with the photo inset 12px inside it.
            It's smaller on a small phone, so the name and the icons fit beside it. */}
        <div className="rise relative [--i:0] size-40 shrink-0 rounded-full border border-line max-[389px]:size-32 max-[344px]:size-24">
          <Image
            src="/portrait.jpg"
            alt="" // the name sits right beside it
            width={134}
            height={134}
            preload
            className="absolute inset-3 size-[calc(100%-1.5rem)] rounded-full object-cover"
          />
        </div>
        <div className="pb-3">
          <h1 id="name" className="rise text-name [--i:1]">
            Ali Ahmed
          </h1>
          <p className="rise mt-1 text-label text-muted lowercase [--i:2]">Dev &amp; designer</p>
          {/* the row is pulled 4px left so its first glyph lines up with the name above it */}
          <Socials className="rise mt-3 -ml-1 [--i:3]" />
        </div>
      </div>
      <Clock />
      <Vine />
      {/* A pencilled confession out in the left margin, across from the vine's, with an arrow to the edge of the sheet:
          the frame's band ends 33px out, the arrow starts 8px past it and the words 8px past that. Where there's no
          margin to write in it's under the about paragraph instead (see Now.tsx). */}
      <p className="rise absolute top-24 right-full mr-[97px] hidden w-32 text-right font-hand text-note text-muted [--i:6] xl:block">
        yes, i know. another “design engineer” with an a4 layout.
        <svg
          aria-hidden="true"
          viewBox="0 0 48 20"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.25"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="absolute top-1 left-full ml-2 w-12"
        >
          <path d="M2 6C14 1 31 3 45 15" />
          <path d="M45 15l-7-.5M45 15l-1.5-7" />
        </svg>
      </p>
    </section>
  )
}
