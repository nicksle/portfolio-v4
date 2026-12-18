/**
 * Scroll the page to `top` over `ms`, eased in and out: a slower, smoother
 * glide than the browser's own smooth scroll, whose speed can't be set.
 * A wheel, touch or key from the person stops it where it is.
 */
export function scrollSlow(top: number, ms = 1100, reduce = false) {
  if (reduce) { window.scrollTo(0, top); return }
  const from = window.scrollY
  const dist = top - from
  if (Math.abs(dist) < 1) return
  const start = performance.now()
  const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)
  let raf = 0
  const stop = () => {
    cancelAnimationFrame(raf)
    window.removeEventListener('wheel', stop)
    window.removeEventListener('touchstart', stop)
    window.removeEventListener('keydown', stop)
  }
  const frame = (now: number) => {
    const t = Math.min(1, (now - start) / ms)
    window.scrollTo(0, from + dist * ease(t))
    if (t < 1) raf = requestAnimationFrame(frame)
    else stop()
  }
  window.addEventListener('wheel', stop, { passive: true })
  window.addEventListener('touchstart', stop, { passive: true })
  window.addEventListener('keydown', stop)
  raf = requestAnimationFrame(frame)
}
