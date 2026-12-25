/* eslint-disable @next/next/no-img-element -- each size is made by hand, so the small print stays sharp */

// A screen of the dashboard, 1440 by 900, in a size for each kind of display; `big` is the one for looking at up close.
export default function Shot({ name, alt = '', big = false }: { name: string; alt?: string; big?: boolean }) {
  const at = `/work/stafford/${name}`
  return (
    <img
      {...(big
        ? { src: `${at}-3x.webp` }
        : {
            src: `${at}.webp`,
            srcSet: `${at}-768.webp 768w, ${at}.webp 1536w`,
            sizes: '(max-width: 830px) 100vw, 768px',
          })}
      alt={alt}
      width={1440}
      height={900}
      draggable={false}
      decoding="async"
      className="block size-full object-cover object-top"
    />
  )
}
