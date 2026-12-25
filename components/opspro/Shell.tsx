// A phone, 390 by 844 points like the ones the app was drawn for: a black bezel, a status bar and whatever's on its
// screen. `width` is how wide the screen is shown, and everything on it scales with that.
export const W = 390
export const H = 844

export default function Shell({
  width,
  time,
  label,
  dark = false,
  children,
}: {
  width: number
  time: string
  label?: string
  dark?: boolean // light status bar, for a dark screen
  children: React.ReactNode
}) {
  const k = width / W
  return (
    <div
      role={label ? 'group' : undefined}
      aria-label={label}
      className="relative shrink-0 bg-black [[data-theme=night]_&]:outline [[data-theme=night]_&]:outline-white/20"
      style={{ width: width + 16 * k, height: (H + 16) * k, borderRadius: 60 * k, padding: 8 * k }}
    >
      <div className="relative overflow-hidden bg-white" style={{ width, height: H * k, borderRadius: 52 * k }}>
        <div
          className="absolute top-0 left-0 origin-top-left"
          style={{ width: W, height: H, transform: `scale(${k})` }}
        >
          {children}
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute inset-x-0 top-0 flex h-[59px] items-center justify-between px-9 text-[17px] font-semibold ${dark ? 'text-white' : 'text-[#0F1A1A]'}`}
          >
            <span className="tabular-nums">{time}</span>
            <span className="absolute top-3 left-1/2 h-[34px] w-[118px] -translate-x-1/2 rounded-full bg-black" />
            <svg viewBox="0 0 62 14" fill="currentColor" className="h-3.5 w-[62px]">
              <path d="M0 9h3v4H0zM5 7h3v6H5zM10 4h3v9h-3zM15 1h3v12h-3z" />
              <path d="M31 3.200c2.600 0 5 1 6.800 2.700l1.300-1.400A11.700 11.700 0 0 0 31 1.300c-3.100 0-6 1.200-8.100 3.200l1.300 1.400A9.800 9.800 0 0 1 31 3.200zm0 4c1.500 0 2.900.6 4 1.600l1.300-1.400A7.700 7.700 0 0 0 31 5.300c-2 0-3.900.8-5.300 2.100L27 8.800c1.100-1 2.500-1.600 4-1.600zm0 3.900L33.600 9.900a3.700 3.700 0 0 0-5.200 0z" />
              <rect
                x="43.500"
                y="1.500"
                width="15"
                height="11"
                rx="3"
                fill="none"
                stroke="currentColor"
                opacity=".45"
              />
              <rect x="45" y="3" width="12" height="8" rx="1.500" />
              <path d="M60 5v4a2 2 0 0 0 0-4z" opacity=".5" />
            </svg>
          </div>
        </div>
      </div>
    </div>
  )
}
