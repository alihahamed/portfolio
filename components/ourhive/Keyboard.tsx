import Image from 'next/image'
import { Iphone } from '@/components/site/Screens'

// One sheet of the OurHive app, twice, as the keyboard comes up and goes down again: how it was, the button covered and
// then jumping, and how it is, the two moving as one. It's the real sheet in three layers (the sheet without its foot, the
// foot, the keyboard), moved by the `keys`, `ride` and `jump` keyframes in globals.css. With reduced motion they stay put.
const LAYER = 'absolute inset-x-0 h-auto w-full motion-reduce:animate-none'

const Sheet = ({ foot }: { foot: string }) => (
  <Iphone>
    <Image src="/work/ourhive/sheet.webp" alt="" width={804} height={1748} sizes="200px" className="h-auto w-full" />
    <Image
      src="/work/ourhive/sheet-foot.webp"
      alt=""
      width={804}
      height={232}
      sizes="200px"
      className={`${LAYER} bottom-[4.6%] ${foot}`}
    />
    <Image
      src="/work/ourhive/keyboard.webp"
      alt=""
      width={804}
      height={584}
      sizes="200px"
      className={`${LAYER} bottom-0 translate-y-full animate-[keys_5s_cubic-bezier(0.32,0.72,0,1)_infinite]`}
    />
  </Iphone>
)

export default function Keyboard() {
  return (
    <div className="mt-8">
      <div className="mx-auto grid max-w-md grid-cols-2 gap-8 sm:gap-14">
        <figure>
          <Sheet foot="animate-[jump_5s_step-end_infinite]" />
          <figcaption className="mt-3 font-hand text-note text-ink">before. covered, then it jumps</figcaption>
        </figure>
        <figure>
          <Sheet foot="animate-[ride_5s_cubic-bezier(0.32,0.72,0,1)_infinite]" />
          <figcaption className="mt-3 font-hand text-note text-ink">now. they move together</figcaption>
        </figure>
      </div>
      <p className="mt-4 text-center text-small text-muted motion-reduce:hidden">slowed down so you can see it</p>
    </div>
  )
}
