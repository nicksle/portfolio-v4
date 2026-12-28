import { useEffect, useRef } from 'react'

type Props = {
  src: string
  poster?: string
  label?: string
  /** Share of the clip that must be on screen before it plays. */
  threshold?: number
}

/**
 * A muted looping clip that downloads nothing until it is near the screen,
 * plays only while it is on screen and pauses as soon as it leaves.
 * Ancestors that clip (carousels, scrolling columns) count, so a slide
 * scrolled out of a carousel stays paused too. With reduced motion it only
 * loads the first frame.
 */
export function InViewVideo({ src, poster, label, threshold = 0.25 }: Props) {
  const ref = useRef<HTMLVideoElement>(null)
  useEffect(() => {
    const v = ref.current
    if (!v) return
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting && e.intersectionRatio >= threshold) {
        if (reduce) { if (!poster) v.preload = 'metadata' }
        else v.play().catch(() => {})
      } else if (!v.paused) v.pause()
    }, { threshold: [0, threshold] })
    io.observe(v)
    return () => { io.disconnect(); v.pause() }
  }, [src, poster, threshold])
  return (
    <video
      ref={ref}
      src={src}
      poster={poster}
      muted
      loop
      playsInline
      preload="none"
      aria-label={label}
      aria-hidden={label ? undefined : true}
    />
  )
}
