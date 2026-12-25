import Image from 'next/image'

// Each brand's own mark, small. WokeWorks' and ADX's are a square with a shape cut out of it, drawn in the text colour
// with the cut-out in the page's; OurHive's keeps its yellow.
export const MARKS: Record<string, React.ReactNode> = {
  wokeworks: (
    <svg viewBox="0 0 100 100" aria-hidden="true" className="size-5 shrink-0">
      <path fill="currentColor" d="M0 0h100v100H0z" />
      <path
        fill="var(--bg)"
        d="M12.5 33.211H22.864L30.05 57.6L27.009 57.669L34.955 33.211H43.523L51.503 57.6L48.463 57.669L56.408 33.211H64.976L72.956 57.6L69.916 57.669L77.136 33.211H87.5L75.892 66.789H67.256L59.448 43.574H62.074L54.128 66.789H45.561L37.995 43.574H40.621L32.675 66.789H24.108L12.5 33.211Z"
      />
    </svg>
  ),
  adx: (
    <svg viewBox="0 0 1000 1000" aria-hidden="true" className="size-4 shrink-0">
      <path fill="currentColor" d="M0 0h1000v1000H0z" />
      <g fill="var(--bg)">
        <path d="M150 441.67h333.33v116.67H150zM258.33 333.33H375v333.33H258.33z" />
        <g transform="rotate(45 691.67 500)">
          <path d="M491.67 441.67h400v116.67h-400zM633.33 300H750v400H633.33z" />
        </g>
      </g>
    </svg>
  ),
  // its own two rings, the near one in the text colour and the far one in its teal
  opspro: (
    <svg viewBox="0 0 100 100" aria-hidden="true" className="size-5 shrink-0">
      <circle cx="64" cy="50" r="23" fill="none" stroke="#00CCBC" strokeWidth="12" />
      <circle cx="36" cy="50" r="23" fill="none" stroke="currentColor" strokeWidth="12" />
    </svg>
  ),
  // its own crest, in colour, like OurHive's mark
  stafford: <Image src="/work/stafford-mark.png" alt="" width={67} height={80} className="h-5 w-auto shrink-0" />,
  // no logo of its own yet, so a square with its initial cut out, in the manner of the other two
  findmyatma: (
    <svg viewBox="0 0 100 100" aria-hidden="true" className="size-5 shrink-0">
      <path fill="currentColor" d="M0 0h100v100H0z" />
      <path
        fill="var(--bg)"
        d="M42 80V48H32V38h10v-6c0-10 6-15 16-15 3 0 6 .4 8 1v10c-1.500-.5-3-.7-5-.7-4 0-6 2-6 6V38h11v10H55v32z"
      />
    </svg>
  ),
  // its own mark, a pair of curtains on a rod, without the rings, which are too fine to draw this small
  curtain: (
    <svg viewBox="2 2 96 96" aria-hidden="true" className="mr-1.5 inline size-4 align-[-3px]">
      <defs>
        <mask id="curtain-folds" maskUnits="userSpaceOnUse" x="0" y="0" width="100" height="100">
          <path fill="#fff" d="M0 0h100v100H0z" />
          <path
            d="M31 16C28 46 24 70 18 98M69 16C72 46 76 70 82 98"
            fill="none"
            stroke="#000"
            strokeWidth="5"
          />
        </mask>
      </defs>
      <path d="M7 9h86" stroke="currentColor" strokeWidth="8" strokeLinecap="round" />
      <path
        mask="url(#curtain-folds)"
        fill="currentColor"
        d="M10 19h39c-4 27-13 53-22 73q-4 4-8 0-4.500 4-9 0zM90 19H51c4 27 13 53 22 73q4 4 8 0 4.500 4 9 0z"
      />
    </svg>
  ),
  ourhive: (
    <svg viewBox="90 18 1420 1564" aria-hidden="true" className="size-5 shrink-0">
      <path
        fill="#FFC904"
        d="M924 51.6l462.100 266.800A248 248 0 0 1 1510.100 533.200v533.600a248 248 0 0 1-124 214.800L924 1548.400a248 248 0 0 1-248 0L213.900 1281.600A248 248 0 0 1 89.900 1066.800V533.200a248 248 0 0 1 124-214.800L676 51.600a248 248 0 0 1 248 0z"
      />
      <g fill="#222220">
        <circle cx="527.5" cy="588" r="94.3" />
        <circle cx="1027.5" cy="692" r="94.3" />
        <path d="M470.9 747.5H839a39.500 39.500 0 0 1 0 79H477.600a59.500 57 0 0 0 0 114h212.900a25 25 0 0 1 0 50H470.900a148.600 121.500 0 0 1 0-243z" />
        <path d="M1134.400 854.500a143.400 125.500 0 0 1 0 251H1057a25 25 0 0 1 0-50h65.200a57.400 61 0 0 0 0-122H738a39.500 39.500 0 0 1 0-79z" />
      </g>
    </svg>
  ),
  // not a brand, so what it runs on: a cutting chai, in the kind of small fluted glass the desk is covered in. 24px in a
  // 20px space, since a glass drawn in outline looks smaller than the solid marks beside it.
  freelance: (
    <svg viewBox="0 0 40 40" aria-hidden="true" className="-mx-0.5 size-6 shrink-0">
      <defs>
        <linearGradient id="chai-tea" x1="0" y1="0" x2="0" y2="1">
          <stop stopColor="#E9A562" />
          <stop offset="1" stopColor="#A4511C" />
        </linearGradient>
      </defs>
      <path
        fill="none"
        stroke="currentColor"
        strokeOpacity=".5"
        strokeWidth="1.800"
        strokeLinecap="round"
        d="M16.500 6.500c-2.200-1.700 1.800-3.200 0-5.300M23.500 6.500c-2.200-1.700 1.800-3.200 0-5.300"
      />
      <path
        fill="currentColor"
        fillOpacity=".12"
        d="M6 11c1.200 4 2.600 6 3 10l1.600 15.500c.1 1.400 1 2.300 2.400 2.300h14c1.400 0 2.300-.9 2.400-2.300L31 21c.4-4 1.800-6 3-10z"
      />
      <path
        fill="url(#chai-tea)"
        d="M8 14.500c.9 2.500 1.700 4 2 6.500l1.400 13h17.200L30 21c.3-2.500 1.100-4 2-6.500z"
      />
      <path
        fill="#6E3210"
        fillOpacity=".5"
        d="M13.700 21.500h1.800l.8 12.500h-1.600zM19.100 21.500h1.800V34h-1.800zM24.500 21.500h1.800L25.300 34h-1.600z"
      />
      <path
        fill="#FFE3BC"
        fillOpacity=".55"
        d="M11.300 21.500h1.500l1.100 12.500h-1.400zM16.500 21.500H18l.3 12.500h-1.200z"
      />
      <ellipse cx="20" cy="14.800" rx="12" ry="2.600" fill="#F8D3A0" />
      <ellipse cx="20" cy="14.800" rx="8" ry="1.300" fill="#EDB678" />
      <path
        fill="none"
        stroke="currentColor"
        strokeWidth="1.800"
        strokeLinejoin="round"
        d="M6 11c1.200 4 2.600 6 3 10l1.600 15.500c.1 1.400 1 2.300 2.400 2.300h14c1.400 0 2.300-.9 2.400-2.300L31 21c.4-4 1.800-6 3-10"
      />
      <ellipse cx="20" cy="11" rx="14" ry="2.500" fill="none" stroke="currentColor" strokeWidth="1.800" />
      <path stroke="currentColor" strokeWidth="1.600" d="M11.500 35h17" />
    </svg>
  ),
}
