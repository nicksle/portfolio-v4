import { EMAIL } from '@/data/contact'
import { useRef } from 'react'

import { LayeredLogo } from '@/components/intro/LayeredLogo'
import { CASES } from '@/data/cases'
import { WORK } from '@/data/work'
import { usePushReveal } from '@/lib/usePushReveal'
import './SiteFooter.css'

/**
 * The footer: a slim bound bar like the header. The logo small on the left,
 * © nkle.design on the right. Folded shut at the end of the page until you
 * push on past it (usePushReveal); after Up next, on a case study.
 */
export function SiteFooter() {
  const ref = useRef<HTMLElement>(null)
  const { shown, open } = usePushReveal(ref)

  return (
    <footer
      ref={ref}
      className={`site-footer${shown ? ' is-shown' : ''}`}
      aria-label="Footer"
      data-fold=""
      data-open={shown || undefined}
      // tabbing in opens it, so it's never hidden from the keyboard
      onFocusCapture={open}
    >
      <div className="sf-fold">
        <div className="sf-box">
          <span className="sf-logo" aria-hidden="true"><LayeredLogo size="small" /></span>
          <a className="sf-mark sf-email" href={`mailto:${EMAIL}`}>{EMAIL}</a>
          <span className="sf-mark">© {new Date().getFullYear()} nkle.design</span>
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
 * the one after it smaller. Folded shut until the reader has been through
 * every chapter and pushes on past the end of the last one (or presses the
 * last chapter's Up next button, which sends 'up-next:open'). A Plug study's sibling is labelled as the other
 * side of the same product.
 */
export function UpNext({ current, onOpen, onAll }: {
  current: string
  onOpen: (entry: number, project: number) => void
  onAll: () => void
}) {
  const ref = useRef<HTMLElement>(null)
  const { shown, open } = usePushReveal(ref, 'up-next:open')
  const i = ORDER.indexOf(current)
  if (i < 0) return null
  const ids = [ORDER[(i + 1) % ORDER.length], ORDER[(i + 2) % ORDER.length]]
  return (
    <section
      ref={ref}
      className={`up-next${shown ? ' is-shown' : ''}`}
      aria-labelledby="up-next-title"
      data-fold=""
      data-open={shown || undefined}
      onFocusCapture={open}
    >
      <div className="un-fold">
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
      </div>
    </section>
  )
}
