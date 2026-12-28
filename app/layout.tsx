import type { Metadata } from 'next'
import { Mona_Sans, Caveat } from 'next/font/google'
import Turn from '@/components/site/Turn'
import './globals.css'

const mona = Mona_Sans({ variable: '--font-mona-sans', subsets: ['latin'] })
const caveat = Caveat({ variable: '--font-caveat', subsets: ['latin'] })

export const metadata: Metadata = {
  metadataBase: new URL('https://hiali.dev'), // the cover in a shared link (opengraph-image.png) needs its full address
  title: 'Ali Ahmed',
  description: 'design engineer. some of my work.',
}

// The theme follows the clock where Ali is, not the visitor's: day from 6 to 18 IST, night otherwise. It runs before
// paint so the page never flashes the wrong sky.
// It also sets --arc, how far through that day or night it is (0 to 1), which places the sun or moon in the sky.
// ponytail: fixed hours; swap in real sunrise and sunset if the difference ever shows.
// The browser's own bar takes the page's colour from it too (--bg, here and in Dock.tsx).
const THEME = `(e=>{const p=new Intl.DateTimeFormat('en-GB',{hour:'numeric',minute:'numeric',hourCycle:'h23',timeZone:'Asia/Kolkata'}).formatToParts(new Date()),g=t=>+p.find(x=>x.type===t).value,h=g('hour')+g('minute')/60;const day=h>=6&&h<18,m=document.createElement('meta');e.dataset.theme=day?'day':'night';m.name='theme-color';m.content=day?'#fafaf9':'#0a0b0f';document.head.append(m);e.style.setProperty('--arc',(((h+18)%12)/12).toFixed(3))})(document.documentElement)`

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth" // so a new page opens at its place instead of scrolling there
      suppressHydrationWarning // the script above sets data-theme before React hydrates
      className={`${mona.variable} ${caveat.variable}`}
    >
      <body>
        <script dangerouslySetInnerHTML={{ __html: THEME }} />
        <Turn>{children}</Turn>
      </body>
    </html>
  )
}
