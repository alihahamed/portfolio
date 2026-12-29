import { useEffect, useState, type RefObject } from 'react'

// A part of the page that makes an entrance the first time it's scrolled to. It returns 'still' (how it always looks, and
// all there is without JavaScript, with reduced motion, or if it was on the screen from the start), 'wait' while it's out
// of sight, so its first frame can be got ready, 'go' for the `ms` the entrance takes, and then 'still' again. `ready`
// holds it at 'wait' until there's something to show, and `much` is how much of it has to be in view, clear of the dock.
// `opening` is for what comes up with the page: if it's on the screen that soon, it goes then, that many ms in.
export function useEntrance(ref: RefObject<HTMLElement | null>, ms: number, { ready = true, much = 0.5, opening = 0 } = {}): 'still' | 'wait' | 'go' {
  const [phase, setPhase] = useState<'still' | 'wait' | 'seen'>('still')
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let first = true
    let turn = 0
    const watch = new IntersectionObserver(
      ([entry]) => {
        if (first) {
          first = false
          const left = opening - performance.now()
          if (entry.isIntersecting) watch.disconnect()
          if (entry.isIntersecting && left <= 0) return
          if (entry.isIntersecting) turn = window.setTimeout(() => setPhase('seen'), left)
          return setPhase('wait')
        }
        // enough of it, or its top has gone by already on a quick scroll or a short screen
        if (entry.intersectionRatio < much && !(entry.isIntersecting && entry.boundingClientRect.top < 0)) return
        watch.disconnect()
        setPhase('seen')
      },
      { threshold: [0, much], rootMargin: '0px 0px -10% 0px' },
    )
    watch.observe(ref.current!)
    return () => {
      clearTimeout(turn)
      watch.disconnect()
    }
  }, [ref, much, opening])
  const go = phase === 'seen' && ready
  useEffect(() => {
    if (!go) return
    const end = setTimeout(() => setPhase('still'), ms)
    return () => clearTimeout(end)
  }, [go, ms])
  return go ? 'go' : phase === 'still' ? 'still' : 'wait'
}
