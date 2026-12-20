import { useEffect, useRef, useState } from 'react'

import { LayeredLogo } from '@/components/intro/LayeredLogo'
import { CASES } from '@/data/cases'
import { WORK } from '@/data/work'
import './SiteFooter.css'

/* How hard you have to push past the end before the footer comes up:
   wheel distance (px) in one gesture, or a finger's pull (px) */
const WHEEL_PUSH = 260
const TOUCH_PULL = 110

/**
 * The footer: a slim bound bar like the header. The logo small on the left,
 * a mono line in the middle, and back to top on the right.
 *
 * It isn't there until you ask for it: folded shut at the very end of the
 * page, it opens only when you're already at the bottom and push on past it,
 * a deliberate scroll or pull rather than the momentum that brought you
 * there. The page rides up with it as it opens. Scroll back up until it's
 * out of sight and it folds shut again.
 */
export function SiteFooter() {
  const ref = useRef<HTMLElement>(null)
  const [shown, setShown] = useState(false)
  const shownRef = useRef(false)

  useEffect(() => {
    const doc = document.documentElement
    const atBottom = () => window.innerHeight + window.scrollY >= doc.scrollHeight - 2
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let follow = 0
    const show = () => {
      if (shownRef.current) return
      shownRef.current = true
      setShown(true)
      // keep the page pinned to its end while the footer opens, so the
      // content rides up with it
      const until = performance.now() + (reduce ? 0 : 520)
      const step = () => {
        window.scrollTo(0, doc.scrollHeight)
        if (performance.now() < until) follow = requestAnimationFrame(step)
      }
      follow = requestAnimationFrame(step)
    }

    // Wheel / trackpad: only a gesture that starts at the bottom counts
    let last = 0, push = 0, fromBottom = false
    const onWheel = (e: WheelEvent) => {
      const now = performance.now()
      if (now - last > 250) { push = 0; fromBottom = atBottom() }   // a pause starts a new gesture
      last = now
      if (shownRef.current || e.deltaY <= 0 || !fromBottom || !atBottom()) { if (e.deltaY < 0) push = 0; return }
      push += e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? window.innerHeight : 1)
      if (push > WHEEL_PUSH) show()
    }

    // Touch: a pull up that starts with the page already at its end
    let y0 = 0, armed = false
    const onTouchStart = (e: TouchEvent) => { armed = !shownRef.current && atBottom(); y0 = e.touches[0]?.clientY ?? 0 }
    const onTouchMove = (e: TouchEvent) => {
      if (!armed) return
      if (y0 - (e.touches[0]?.clientY ?? y0) > TOUCH_PULL) { armed = false; show() }
    }

    // Folds shut again once it's scrolled out of sight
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
    return () => {
      cancelAnimationFrame(follow)
      window.removeEventListener('wheel', onWheel)
      window.removeEventListener('touchstart', onTouchStart)
      window.removeEventListener('touchmove', onTouchMove)
      window.removeEventListener('scroll', onScroll)
    }
  }, [])

  return (
    <footer
      ref={ref}
      className={`site-footer${shown ? ' is-shown' : ''}`}
      aria-label="Footer"
      // tabbing in opens it, so it's never hidden from the keyboard
      onFocusCapture={() => { if (!shownRef.current) { shownRef.current = true; setShown(true) } }}
    >
      <div className="sf-fold">
        <div className="sf-box">
          <div className="sf-cell sf-logo" aria-hidden="true">
            <LayeredLogo size="small" />
          </div>
          <div className="sf-cell sf-mid">© {new Date().getFullYear()} Nick Le</div>
          <button type="button" className="sf-cell sf-top" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
            <span className="sf-top-label">Back to top</span>
            <span className="sf-top-arrow" aria-hidden="true">↑</span>
          </button>
        </div>
      </div>
    </footer>
  )
}

/* The case studies, in reading order: Up next walks this loop */
const ORDER = ['tanda-nux', 'plug', 'jetfuel']
/* The two halves of The Plug point at each other */
const PAIRS: Record<string, string> = { plug: 'jetfuel', jetfuel: 'plug' }

function locate(id: string) {
  for (let e = 0; e < WORK.length; e++) {
    const p = WORK[e].projects.findIndex((x) => x.id === id)
    if (p >= 0) return { entry: e, project: p, work: WORK[e], proj: WORK[e].projects[p] }
  }
  return null
}

/**
 * Up next, under a case study: the next study in the loop as a big card,
 * the one after it smaller. A Plug study's sibling is labelled as the other
 * side of the same product.
 */
export function UpNext({ current, onOpen, onAll }: {
  current: string
  onOpen: (entry: number, project: number) => void
  onAll: () => void
}) {
  const i = ORDER.indexOf(current)
  if (i < 0) return null
  const ids = [ORDER[(i + 1) % ORDER.length], ORDER[(i + 2) % ORDER.length]]
  return (
    <section className="up-next" aria-labelledby="up-next-title">
      <div className="un-inner">
      <div className="un-head">
        <h2 id="up-next-title" className="un-title">Up next</h2>
        <button type="button" className="un-all" onClick={onAll}>← All work</button>
      </div>
      <div className="un-cards">
        {ids.map((id, k) => {
          const at = locate(id)
          const cs = CASES[id]
          if (!at || !cs) return null
          const eyebrow = PAIRS[current] === id ? 'The other side of The Plug' : k === 0 ? 'Next case study' : 'Also read'
          return (
            <button key={id} type="button" className={`un-card${k === 0 ? ' is-main' : ''}`} onClick={() => onOpen(at.entry, at.project)}>
              <span className="un-media">{(cs.cover ?? at.proj.media) && <img src={cs.cover ?? at.proj.media} alt="" />}</span>
              <span className="un-text">
                <span className="un-eyebrow">{eyebrow}</span>
                <span className="un-name">{at.proj.title}</span>
                <span className="un-co">{at.work.company} · {at.work.years}</span>
                {k === 0 && <span className="un-sum">{cs.summary}</span>}
                <span className="un-go">Read the case study <span aria-hidden="true">→</span></span>
              </span>
            </button>
          )
        })}
      </div>
      </div>
    </section>
  )
}
