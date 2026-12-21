import { useCallback, useEffect, useRef, useState, type RefObject } from 'react'

/* How hard you have to push past the end before a fold opens: wheel
   distance (px) in one gesture, or a finger's pull (px) */
const WHEEL_PUSH = 260
const TOUCH_PULL = 110

/* When any fold last opened. A push only counts if its gesture began after
   this (and half a second has passed), so one long push or its momentum
   can't open two folds (Up next, then the footer). */
let lastReveal = 0

/**
 * A fold at the end of the page that stays shut until it's asked for: it
 * opens only when the page is already at its bottom and you push on past it,
 * a deliberate scroll or pull rather than the momentum that brought you
 * there. The page rides up with it as it opens. Scroll back up until it's out
 * of sight and it shuts again.
 *
 * Folds open in page order: the element carries data-fold, and only the
 * first fold on the page that isn't open (no data-open) answers a push. So
 * on a case study, Up next comes first and the footer takes a second push.
 *
 * `open()` opens it from code (a button), and `openEvent` names a window
 * event that does the same.
 */
export function usePushReveal(ref: RefObject<HTMLElement | null>, openEvent?: string) {
  const [shown, setShown] = useState(false)
  const shownRef = useRef(false)
  const followRef = useRef(0)

  const open = useCallback(() => {
    if (shownRef.current) return
    shownRef.current = true
    lastReveal = performance.now()
    setShown(true)
    // keep the page pinned to its end while the fold opens, so the content
    // rides up with it
    const doc = document.documentElement
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const until = performance.now() + (reduce ? 0 : 560)
    cancelAnimationFrame(followRef.current)
    const step = () => {
      window.scrollTo(0, doc.scrollHeight)
      if (performance.now() < until) followRef.current = requestAnimationFrame(step)
    }
    followRef.current = requestAnimationFrame(step)
  }, [])

  useEffect(() => {
    const doc = document.documentElement
    const atBottom = () => window.innerHeight + window.scrollY >= doc.scrollHeight - 2
    const isNext = () => {
      const first = document.querySelector('[data-fold]:not([data-open])')
      return !!ref.current && first === ref.current
    }

    // Wheel / trackpad: only a gesture that starts at the bottom counts
    let last = 0, push = 0, fromBottom = false, began = 0
    const onWheel = (e: WheelEvent) => {
      const now = performance.now()
      if (now - last > 250) { push = 0; began = now; fromBottom = atBottom() }   // a pause starts a new gesture
      last = now
      if (shownRef.current || e.deltaY <= 0 || !fromBottom || began < lastReveal + 500 || !atBottom() || !isNext()) {
        if (e.deltaY < 0) push = 0
        return
      }
      push += e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? window.innerHeight : 1)
      if (push > WHEEL_PUSH) open()
    }

    // Touch: a pull up that starts with the page already at its end
    let y0 = 0, armed = false, touchAt = 0
    const onTouchStart = (e: TouchEvent) => {
      armed = !shownRef.current && atBottom()
      touchAt = performance.now()
      y0 = e.touches[0]?.clientY ?? 0
    }
    const onTouchMove = (e: TouchEvent) => {
      if (!armed || touchAt < lastReveal + 500 || !isNext()) return
      if (y0 - (e.touches[0]?.clientY ?? y0) > TOUCH_PULL) { armed = false; open() }
    }

    // Shuts again once it's scrolled out of sight
    const onScroll = () => {
      if (!shownRef.current || !ref.current) return
      if (ref.current.getBoundingClientRect().top > window.innerHeight + 4) {
        shownRef.current = false
        setShown(false)
      }
    }

    window.addEventListener('wheel', onWheel, { passive: true })
    window.addEventListener('touchstart', onTouchStart, { passive: true })
    window.addEventListener('touchmove', onTouchMove, { passive: true })
    window.addEventListener('scroll', onScroll, { passive: true })
    if (openEvent) window.addEventListener(openEvent, open)
    return () => {
      cancelAnimationFrame(followRef.current)
      window.removeEventListener('wheel', onWheel)
      window.removeEventListener('touchstart', onTouchStart)
      window.removeEventListener('touchmove', onTouchMove)
      window.removeEventListener('scroll', onScroll)
      if (openEvent) window.removeEventListener(openEvent, open)
    }
  }, [ref, open, openEvent])

  return { shown, open }
}
