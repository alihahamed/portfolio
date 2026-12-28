import Image from 'next/image'
import { MARKS } from '@/components/site/marks'
import Section from '@/components/site/Section'

// Where Ali has worked, simply said: a sentence for each, and nothing drawn, since the corner above stands on this
// section's line and the pictures of the work come right after it. Pointing at a name brings up something made there, in
// the space beside the words, and quietens the other sentences. The dates are the résumé's (public/resume.pdf), so change
// both together.
function Place({
  name,
  says = name,
  plate,
  size,
}: {
  name: string // whose mark it has
  says?: string
  plate: string
  size: [number, number]
}) {
  return (
    <a
      href="#work"
      className="group/place font-medium whitespace-nowrap underline decoration-line underline-offset-4 transition-colors duration-150 hover:decoration-fg"
    >
      <span aria-hidden="true" className="mr-1.5 inline-flex h-4 items-center align-[-4px]">
        {MARKS[name]}
      </span>
      {says}
      <Image
        src={`/work/plates/${plate}.webp`}
        alt=""
        width={size[0]}
        height={size[1]}
        sizes="180px"
        className="pointer-events-none absolute top-1/2 right-6 h-44 w-auto -translate-y-1/2 scale-[0.97] opacity-0 transition-[opacity,scale] duration-200 ease-soft group-hover/place:scale-100 group-hover/place:opacity-100 group-focus-visible/place:scale-100 group-focus-visible/place:opacity-100 max-md:hidden"
      />
    </a>
  )
}

export default function Experience() {
  return (
    <Section id="experience" label="Where i’ve worked">
      <p className="rise max-w-lg text-body text-pretty [--i:11] *:transition-colors *:duration-200 pointer-fine:has-[a:hover]:[&>span:not(:hover)]:text-muted">
        <span>
          since october 2026 i’ve been at <Place name="ourhive" plate="ourhive-app" size={[1487, 2128]} /> on contract,
          doing the design and a lot of the interface for their app and website.{' '}
        </span>
        <span>
          from june to december i was a design and development intern at{' '}
          <Place name="wokeworks" plate="wokeworks-ascii" size={[1440, 1660]} />, on their own site, the interface for
          adx, and two clients, opspro and stafford.{' '}
        </span>
        <span>
          and since 2025 i’ve been <Place name="freelance" says="freelancing" plate="findmyatma" size={[1239, 1773]} />,
          making landing pages and an app, findmyatma.
        </span>
      </p>
    </Section>
  )
}
