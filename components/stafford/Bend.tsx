'use client'

import { useEffect, useState } from 'react'

// Glass that bends what's behind it, as a filter for a box of this size: near its edge every pixel is taken from a little
// further out, more the closer it is, which is what a thick rounded edge does to light. The browser moves pixels by the
// colours of a map (red across, green down, grey for not at all), so this draws that map.
function map(w: number, h: number, radius: number, band: number, spare: number) {
  const canvas = document.createElement('canvas')
  const [across, down] = [w + spare * 2, h + spare * 2]
  canvas.width = across
  canvas.height = down
  const pen = canvas.getContext('2d')!
  const image = pen.createImageData(across, down)
  for (let y = 0; y < down; y++)
    for (let x = 0; x < across; x++) {
      const [px, py] = [x + 0.5 - across / 2, y + 0.5 - down / 2]
      const [qx, qy] = [Math.abs(px) - w / 2 + radius, Math.abs(py) - h / 2 + radius]
      const corner = Math.hypot(Math.max(qx, 0), Math.max(qy, 0))
      const inside = radius - corner - Math.min(Math.max(qx, qy), 0) // how far it is from the edge
      const push = Math.max(0, 1 - Math.max(0, inside) / band) ** 2
      const [nx, ny] = corner > 0 ? [Math.max(qx, 0) / corner, Math.max(qy, 0) / corner] : qx > qy ? [1, 0] : [0, 1]
      const i = (y * across + x) * 4
      image.data[i] = 127.5 + Math.sign(px) * nx * push * 127
      image.data[i + 1] = 127.5 + Math.sign(py) * ny * push * 127
      image.data[i + 2] = 127
      image.data[i + 3] = 255
    }
  pen.putImageData(image, 0, 0)
  return canvas.toDataURL()
}

export default function Bend({
  id,
  size: [w, h],
  radius,
  band,
  by,
  blur = 0,
  spare = 0,
}: {
  id: string
  size: [number, number]
  radius: number
  band: number // how wide the bent edge is
  by: number // how far it moves things at most
  blur?: number
  spare?: number // how much more there is all round it, for the edge to take from; the box is that much bigger
}) {
  const [href, setHref] = useState('')
  useEffect(() => {
    const frame = requestAnimationFrame(() => setHref(map(w, h, radius, band, spare)))
    return () => cancelAnimationFrame(frame)
  }, [w, h, radius, band, spare])
  const [width, height] = [w + spare * 2, h + spare * 2]
  return (
    <svg aria-hidden="true" className="absolute size-0">
      <filter
        id={id}
        filterUnits="userSpaceOnUse"
        primitiveUnits="userSpaceOnUse"
        x="0"
        y="0"
        width={width}
        height={height}
        colorInterpolationFilters="sRGB"
      >
        {href && (
          <feImage href={href} x="0" y="0" width={width} height={height} preserveAspectRatio="none" result="map" />
        )}
        <feGaussianBlur in="SourceGraphic" stdDeviation={blur} result="soft" />
        {href && <feDisplacementMap in="soft" in2="map" scale={by} xChannelSelector="R" yChannelSelector="G" />}
      </filter>
    </svg>
  )
}
