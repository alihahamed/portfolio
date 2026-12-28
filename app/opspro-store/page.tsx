/* eslint-disable @next/next/no-img-element -- each size is made by hand, so the small print stays sharp */
import type { Metadata } from "next";
import { Link } from "next-transition-router";
import Dock from "@/components/site/Dock";
import Section, { HIT } from "@/components/site/Section";
import Sheet from "@/components/site/Sheet";
import SignOff from "@/components/site/SignOff";
import { TEXT, WIDE } from "@/components/site/Study";

// One page of OpsPro's dashboard, with notes on the design. Nothing on the site links here and search engines
// are asked to leave it out: it's for sending to someone. The stores and the people in the pictures are invented.
export const metadata: Metadata = {
  title: "OpsPro store page · Ali Ahmed",
  description: "an attendance page from opspro, with notes on the design.",
  robots: { index: false, follow: false },
};

const NOTES = [
  {
    id: "stripes",
    label: "Late and absent",
    says: "the grey outline is the planned shift and the solid bar is the time worked. striped parts are time missed, from a late start or a no-show. the status is also written at the end of each row, so it doesn’t depend on colour.",
    alt: "three rows of the timeline: one late, one on time and one striped red for a no-show",
    size: [1764, 340],
  },
  {
    id: "hours",
    label: "Store hours",
    says: "opening and closing times are marked on the timeline and closed hours are shaded. the 11:00 label is hidden here because it would overlap the opening time.",
    alt: "the top of the timeline, with tags for when the store opens and closes",
    size: [1764, 276],
  },
  {
    id: "dash",
    label: "Times",
    says: "a missing clock-in or clock-out time shows as a dash. the font is satoshi. its fixed-width 1 looks like an l, so i used the normal digits.",
    alt: "a worker’s card, with dashes where the clock-in and clock-out times would be",
    size: [712, 392],
  },
];

export default function OpsproStore() {
  return (
    <div className="overflow-clip px-2 sm:px-4">
      <Sheet>
        <header className="px-4 pt-4 pb-12 sm:px-6">
          <Link
            href="/"
            className={`${HIT} relative text-label text-muted lowercase transition-colors duration-150 hover:text-fg`}
          >
            ali ahmed
          </Link>
          <div className="mt-16 grid gap-x-8 gap-y-4 sm:grid-cols-[1fr_24rem]">
            <h1 className="text-[2.75rem] leading-none font-medium tracking-[-0.04em]">
              opspro store page
            </h1>
            <div className="grid gap-3 sm:pt-2">
              <p className="text-body text-pretty">
                opspro is a dashboard for companies with shift workers. this
                page shows today’s attendance at one store.
              </p>
              <p className="text-small text-pretty text-muted">
                i designed this page and built most of it, including the
                timeline, at wokeworks in november 2026. the stores and people
                shown are made up.
              </p>
            </div>
          </div>
        </header>

        <Section id="screen" label="Full page" end="">
          <p className={TEXT}>click the picture to open it full size.</p>
          <a
            href="/work/opspro-store/full.webp"
            target="_blank"
            rel="noreferrer"
            className={`block cursor-zoom-in ${WIDE}`}
          >
            <img
              src="/work/opspro-store/screen.webp"
              alt="one store’s day: totals along the top, the people on the left and everyone’s shift on a timeline"
              width={1440}
              height={900}
              className="block w-full border-t border-line"
            />
          </a>
        </Section>

        {NOTES.map(({ id, label, says, alt, size: [width, height] }) => (
          <Section key={id} id={id} label={label} end="">
            <p className={TEXT}>{says}</p>
            <div className={`${WIDE} border-t border-line bg-white`}>
              <img
                src={`/work/opspro-store/${id}.webp`}
                alt={alt}
                width={width}
                height={height}
                loading="lazy"
                className={`mx-auto block h-auto ${width > 1000 ? "w-full" : "w-full max-w-[356px] py-6"}`}
              />
            </div>
          </Section>
        ))}
        <SignOff />
        <div className="pb-28" />
      </Sheet>
      <Dock
        links={[
          ["Home", "/"],
          ["Stafford", "/stafford"],
          ["Opspro", "/opspro"],
          ["Say hi", "#hi"],
        ]}
      />
    </div>
  );
}
