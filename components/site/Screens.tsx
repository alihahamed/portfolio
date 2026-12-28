import Zoom from '@/components/site/Zoom'

// Screenshots in a case study, always whole: apps in a phone, three to a row (on a phone, one long row to swipe through),
// and websites two to a row or the full width. Under each, in pen, is what it is. Press one to see it large.
export type Shot = { src: string; says: string; size?: [number, number] }
const PHONE: [number, number] = [804, 1748]

// An iPhone round whatever it's given: a metal edge, a black bezel, the four buttons and the camera. Everything is a share
// of its width, so it can be any size.
const KEY = 'absolute w-[2.5px] bg-[#77746f]'
export function Iphone({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative rounded-[15.5%/7.4%] bg-[#08080a] p-[3.4%] shadow-[inset_0_0_0_1.5px_#8d8a86,inset_0_0_0_3px_#2b2a2c,0_22px_34px_-22px_rgb(0_0_0/0.45)]">
      <span aria-hidden="true" className={`${KEY} top-[17%] -left-0.5 h-[3.4%] rounded-l-xs`} />
      <span aria-hidden="true" className={`${KEY} top-[23.5%] -left-0.5 h-[6.4%] rounded-l-xs`} />
      <span aria-hidden="true" className={`${KEY} top-[31.5%] -left-0.5 h-[6.4%] rounded-l-xs`} />
      <span aria-hidden="true" className={`${KEY} top-[26%] -right-0.5 h-[10%] rounded-r-xs`} />
      <div className="relative isolate aspect-[402/874] overflow-hidden rounded-[12.6%/5.8%] bg-white">
        {children}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-[1.6%] left-[34.45%] h-[4.23%] w-[31.1%] rounded-full bg-black"
        />
      </div>
    </div>
  )
}

const Says = ({ children }: { children: React.ReactNode }) => (
  <figcaption className="mt-3 font-hand text-note text-balance text-ink">{children}</figcaption>
)

export function Phones({ shots, two = false }: { shots: Shot[]; two?: boolean }) {
  return (
    <div
      className={`mt-8 gap-x-6 gap-y-8 max-sm:-mx-4 max-sm:flex max-sm:snap-x max-sm:scroll-px-4 max-sm:overflow-x-auto max-sm:px-4 max-sm:pb-2 max-sm:[scrollbar-width:none] sm:grid ${two ? 'sm:grid-cols-2' : 'sm:grid-cols-3'}`}
    >
      {shots.map(({ src, says, size = PHONE }) => (
        <figure key={src + says} className="max-sm:w-[58vw] max-sm:shrink-0 max-sm:snap-start">
          <Iphone>
            <Zoom src={src} alt={says} size={size} sizes="(max-width: 639px) 55vw, 216px" phone />
          </Iphone>
          <Says>{says}</Says>
        </figure>
      ))}
    </div>
  )
}

export function Pages({ shots, wide = false }: { shots: Shot[]; wide?: boolean }) {
  return (
    <div className={`mt-8 grid items-start gap-x-6 gap-y-8 ${wide ? '' : 'sm:grid-cols-2'}`}>
      {shots.map(({ src, says, size = [1600, 1000] }) => (
        <figure key={src}>
          <Zoom
            src={src}
            alt={says}
            size={size}
            sizes={wide ? '720px' : '(max-width: 639px) 94vw, 348px'}
            className="overflow-hidden rounded-lg shadow-[0_14px_30px_-18px_rgb(0_0_0/0.35)] ring-1 ring-line"
          />
          <Says>{says}</Says>
        </figure>
      ))}
    </div>
  )
}
