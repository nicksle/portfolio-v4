import { LayeredLogo } from '@/components/intro/LayeredLogo'
import { CASES } from '@/data/cases'
import { WORK } from '@/data/work'
import './SiteFooter.css'

/**
 * The footer: a slim bound bar like the header. The logo small on the left,
 * a mono line in the middle, and back to top on the right.
 */
export function SiteFooter() {
  return (
    <footer className="site-footer" aria-label="Footer">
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
