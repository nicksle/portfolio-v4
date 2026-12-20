import { useEffect } from 'react'
import type React from 'react'
import { scrollSlow } from '@/lib/scrollSlow'
import { WORK } from '@/data/work'
import { caseStudyFor } from '@/data/cases'
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion'
import { EntryGallery, PinnedTabs, pad2 } from '../work/WorkHistory'
import { CaseBlocks } from './CaseBlocks'
import '../work/WorkHistory.css'
import './CaseStudy.css'

/**
 * A case study page: the cover (its lead-in, like the headline on the work
 * page), then its chapters in the pinned frame, which behaves exactly like
 * the work history (PinnedTabs): the scroll hands off from the cover, the
 * frame snaps in, the header slides away inside it, and the tabs move
 * between chapters.
 */
export function CaseStudy({
  entry: e,
  project: p,
  look = 'print',
}: {
  entry: number
  project: number
  look?: 'print' | 'glass'
  /** back to the work history (the header's ← button does this now) */
  onBack?: () => void
}) {
  const reduce = usePrefersReducedMotion()
  const entry = WORK[e]
  const project = entry.projects[p]
  const cs = caseStudyFor(entry, project)
  const years = entry.years.replace(/\s*–\s*/g, '–')
  /* The title block's corners, as in the V2 case study: the year top right,
     the focus bottom right. cs.meta reads "2023 · User growth". */
  const [year, ...rest] = (cs.meta ?? years).split(' · ')
  const focus = rest.join(' · ') || project.tag
  /* The cover reel (phones): the cover, then images from the chapters */
  const reel = Array.from(new Set([
    cs.cover,
    ...cs.chapters.flatMap((c) => [
      ...c.images.map((im) => im.src),
      ...(c.blocks ?? []).flatMap((b) =>
        b.kind === 'figure' ? [b.src] : b.kind === 'study' ? (b.items ?? []).flatMap((it) => it.images.map((im) => im.src)) : []),
    ]),
  ].filter((x): x is string => !!x))).slice(0, 10)

  useEffect(() => { document.title = `${project.title} · Nick Le` }, [project.title])

  /* The cover's button: down to the chapters, the frame pinned */
  const toChapters = () => {
    const sec = document.querySelector<HTMLElement>('.work-history')
    const frame = sec?.querySelector<HTMLElement>('.wh-frame')
    if (!sec || !frame) return
    const pin = parseFloat(getComputedStyle(frame).top) || 16
    scrollSlow(sec.getBoundingClientRect().top + window.scrollY + 16 - pin, 1400, reduce)
  }

  return (
    <>
      <section className="cs-cover" data-handoff-head aria-labelledby="cs-title">
        <div className="cs-cover-text">
          <header className="cs-titleblock">
            <div className="sh-head-row cs-title-top">
              <span className="sh-index">{pad2(p + 1)}</span>
              <span className="sh-period">{year}</span>
            </div>
            <h1 id="cs-title" className={`cs-title${cs.title ? ' is-long' : ''}`}>{cs.title ?? project.title}</h1>
            <div className="sh-head-row cs-title-bottom">
              <span>Case study · {entry.company}</span>
              <span>{focus}</span>
            </div>
          </header>
          <hr className="cs-rule" />
          <p className="cs-summary">{cs.summary}</p>
        </div>
        {/* Phones: a reel of the case study's images runs across the top */}
        {reel.length > 1 && (
          <div className="cs-reel" aria-hidden="true" style={{ '--reel-n': reel.length } as React.CSSProperties}>
            <div className="cs-reel-track">
              {[0, 1].map((k) => reel.map((src, i) => (
                <img key={`${k}-${i}`} src={src} alt="" className="cs-reel-img" decoding="async" />
              )))}
            </div>
          </div>
        )}
        <div className={`cs-cover-media${reel.length > 1 ? ' has-reel' : ''}`}>
          <div className={`sh-plate${cs.cover ? '' : ' sh-plate-empty'}`}>
            {cs.cover ? <img src={cs.cover} alt="" /> : <span>Image TBD</span>}
          </div>
          {cs.impact && (
            <>
              <hr className="cs-rule" />
              <section className="cs-impact" aria-label="Impact">
                <h2 className="sh-section-label">Impact</h2>
                <div className="cs-impact-row">
                  {cs.impact.map((m, k) => (
                    <div key={m.label} className="cs-impact-item">
                      <span className="cs-impact-top">
                        <span className="sh-index">{pad2(k + 1)}</span>
                      </span>
                      <span className="cs-impact-figure">{m.figure}</span>
                      <span className="cs-impact-label">{m.label}</span>
                    </div>
                  ))}
                </div>
              </section>
            </>
          )}
        </div>
        <button type="button" className="sc-cue cs-cue" onClick={toChapters}>
          <span className="sc-cue-label">Read the case study</span>
          <span className="sc-cue-arrow" aria-hidden="true">&darr;</span>
        </button>
      </section>

      <PinnedTabs
        look={look}
        className="case-body"
        lastAction={{ label: 'Up next', onClick: () => document.querySelector('.up-next')?.scrollIntoView({ behavior: 'smooth' }) }}
        label={`${project.title} case study`}
        tabsLabel="Chapters"
        tabs={cs.chapters.map((c) => ({ id: `${project.id}-${c.id}`, name: c.name, meta: c.meta }))}
        renderPanel={(n, active) => {
          const c = cs.chapters[n]
          return (
            <article className="sh-entry">
              <div className="sh-work">
                {c.images.length > 0 && <EntryGallery slides={c.images} playing={active} />}
                {c.body.length > 0 && (
                  <div className="cs-text">
                    {c.body.map((para, k) => <p key={k}>{para}</p>)}
                  </div>
                )}
                {c.blocks && <CaseBlocks blocks={c.blocks} />}
              </div>
            </article>
          )
        }}
      />
    </>
  )
}

export default CaseStudy
