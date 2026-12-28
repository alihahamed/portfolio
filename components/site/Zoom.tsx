'use client'

import Image from 'next/image'
import { useRef, useState } from 'react'

// A picture that opens large when it's pressed, over the page, and closes on another press or Escape. The large one is the
// file itself, and isn't loaded until then. On a phone a website is already as wide as the screen, so there it opens
// taller than that and swipes sideways. `phone` fits it to the height of the screen, and rounds it like one.
export default function Zoom({
  src,
  alt,
  size: [width, height],
  sizes,
  phone = false,
  className = '',
}: {
  src: string
  alt: string
  size: [number, number]
  sizes: string
  phone?: boolean
  className?: string
}) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [open, setOpen] = useState(false)
  return (
    <>
      <button
        type="button"
        aria-label={`${alt}: see it large`}
        onPointerEnter={() => {
          new window.Image().src = src // so it's there by the time it's pressed
        }}
        onClick={() => {
          setOpen(true)
          dialog.current!.showModal()
        }}
        className={`block w-full cursor-zoom-in transition-opacity duration-150 active:opacity-80 ${className}`}
      >
        <Image src={src} alt="" width={width} height={height} sizes={sizes} className="block h-auto w-full" />
      </button>
      <dialog
        ref={dialog}
        aria-label={alt}
        onClose={() => setOpen(false)}
        onClick={() => dialog.current!.close()}
        className="m-auto max-h-none max-w-none cursor-zoom-out overscroll-contain max-sm:max-w-full bg-transparent p-0 backdrop:bg-bg/95"
      >
        {open && (
          <Image
            src={src}
            alt={alt}
            width={width}
            height={height}
            unoptimized
            className={`block ring-1 ring-line ${phone ? 'h-[min(92dvh,874px)] w-auto rounded-[2.5rem]' : 'h-auto w-[min(94vw,87.5rem)] max-sm:h-[62dvh] max-sm:w-auto max-sm:max-w-none'}`}
          />
        )}
        <button type="button" className="sr-only">
          Close
        </button>
      </dialog>
    </>
  )
}
