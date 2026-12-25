import { Figtree } from 'next/font/google'
import { clock } from '@/components/opspro/parts'

// A whole phone with one of the three directions on it. They're drawn 402 by 874, and it's shown `width` wide.
const figtree = Figtree({ subsets: ['latin'], preload: false })
const [W, H] = [402, 874]
const EDGE = 5

export const tall = (width: number) => ((width - EDGE * 2) / W) * H + EDGE * 2

export default function Frame({
  width,
  t,
  label,
  className = '',
  children,
}: {
  width: number
  t: number
  label?: string // what it is, if it can be used; without one it's a picture
  className?: string
  children: React.ReactNode
}) {
  return (
    <div
      role={label ? 'group' : undefined}
      aria-label={label}
      aria-hidden={!label}
      className={`relative overflow-hidden border-black bg-white [[data-theme=night]_&]:outline [[data-theme=night]_&]:outline-white/20 ${className}`}
      style={{ width, height: tall(width), borderWidth: EDGE, borderRadius: width * 0.15 }}
    >
      <div
        className={`${figtree.className} absolute top-0 left-0 origin-top-left tracking-[-0.1px] text-[#0F1A1A]`}
        style={{ width: W, height: H, transform: `scale(${(width - EDGE * 2) / W})` }}
      >
        {children}
        <span className="absolute top-[18px] left-10 z-20 text-[17px] font-semibold tabular-nums">
          {clock(t).slice(0, -3)}
        </span>
        <span className="absolute top-3 left-1/2 z-20 h-[34px] w-[118px] -translate-x-1/2 rounded-full bg-black" />
      </div>
    </div>
  )
}
