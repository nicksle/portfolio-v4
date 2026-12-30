import { useEffect, useRef, useState } from 'react'

/**
 * Steps through a short looping story while the element is on screen.
 * `durations[i]` is how long beat i holds, in ms. Off screen it goes back
 * to the first beat, so it always plays from the start. With reduced
 * motion it stays on `still`, the beat that tells the story on its own.
 */
export function useBeats<T extends HTMLElement>(durations: readonly number[], still: number) {
  const ref = useRef<T>(null)
  const [beat, setBeat] = useState(0)
  const [visible, setVisible] = useState(false)
  const [reduce, setReduce] = useState(false)

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    const on = () => setReduce(mq.matches)
    on()
    mq.addEventListener('change', on)
    return () => mq.removeEventListener('change', on)
  }, [])

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => {
      setVisible(e.isIntersecting && e.intersectionRatio >= 0.35)
      if (!e.isIntersecting) setBeat(0)
    }, { threshold: [0, 0.35] })
    io.observe(el)
    return () => io.disconnect()
  }, [])

  useEffect(() => {
    if (!visible || reduce) return
    const t = window.setTimeout(() => setBeat((b) => (b + 1) % durations.length), durations[beat])
    return () => window.clearTimeout(t)
  }, [visible, reduce, beat, durations])

  return [ref, reduce ? still : beat] as const
}
