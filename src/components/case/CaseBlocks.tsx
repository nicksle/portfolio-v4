import { useState } from 'react'
import type { CaseBlock, CaseLane, CaseTile } from '@/data/cases'
import { pad2 } from '../work/WorkHistory'

/**
 * A chapter's blocks, in the site's print style and index motif: labelled
 * text, text beside a figure, tiles in threes, goal columns, research
 * studies, rules.
 */
export function CaseBlocks({ blocks }: { blocks: CaseBlock[] }) {
  return (
    <div className="cb">
      {blocks.map((b, i) => <Block key={i} block={b} />)}
    </div>
  )
}

function Label({ children }: { children?: string }) {
  return children ? <h3 className="sh-section-label cb-label">{children}</h3> : null
}

function Paras({ body }: { body: string[] }) {
  return <>{body.map((p, k) => <p key={k}>{p}</p>)}</>
}

/** index · label on top, the title, then its text, in a bordered box */
function Tile({ t }: { t: CaseTile }) {
  return (
    <article className="cb-tile">
      <div className="sh-head-row cb-tile-top">
        <span className="sh-index">{t.index}</span>
        <span className="sh-period">{t.label}</span>
      </div>
      <h4 className="cb-tile-title">{t.title}</h4>
      <div className="cb-tile-body"><Paras body={t.body} /></div>
    </article>
  )
}

function Block({ block: b }: { block: CaseBlock }) {
  switch (b.kind) {
    case 'rule':
      return <hr className="cb-rule" />
    case 'text':
      return (
        <section className="cb-text">
          <Label>{b.label}</Label>
          <Paras body={b.body} />
        </section>
      )
    case 'figure':
      return (
        <section className="cb-figure">
          <div className="cb-text">
            <Label>{b.label}</Label>
            <Paras body={b.body} />
          </div>
          <figure className={`sh-plate cb-figure-plate${b.src ? '' : ' is-empty'}`}>
            {b.src ? <img src={b.src} alt={b.alt} /> : <span>{b.alt}</span>}
          </figure>
        </section>
      )
    case 'tiles':
      return (
        <section>
          <Label>{b.label}</Label>
          <div className="cb-tiles">{b.items.map((t) => <Tile key={t.index + t.title} t={t} />)}</div>
        </section>
      )
    case 'columns':
      return (
        <section className="cb-columns">
          {b.columns.map((c) => (
            <div key={c.label} className="cb-column">
              <Label>{c.label}</Label>
              {c.items.map((t) => <Tile key={t.index + t.title} t={t} />)}
            </div>
          ))}
        </section>
      )
    case 'study':
      return <Study block={b} />
    case 'skim':
      return <p className="cb-skim">{b.text}</p>
    case 'journey':
      return <Journey block={b} />
    case 'details':
      return (
        <details className="cb-details">
          <summary>
            <span className="cb-details-tag">Go deeper</span>
            <span className="cb-details-title">{b.summary}</span>
            <span className="cb-details-mark" aria-hidden="true">+</span>
          </summary>
          <div className="cb-details-body"><CaseBlocks blocks={b.blocks} /></div>
        </details>
      )
  }
}

/**
 * A research method: its index · method row, title and what it was; then
 * the things it looked at as a strip of numbered tabs. The open one shows
 * its screens side by side and its numbered notes under them.
 */
function Study({ block: b }: { block: Extract<CaseBlock, { kind: 'study' }> }) {
  const [open, setOpen] = useState(0)
  const items = b.items ?? []
  const item = items[open]
  return (
    <section className="cb-study">
      <div className="sh-head-row cb-study-top">
        <span className="sh-index">{b.index}</span>
        <span className="sh-period">{b.method}</span>
      </div>
      <h4 className="cb-study-title">{b.title}</h4>
      <div className="cb-study-intro">
        <p>{b.body}</p>
        {b.bullets && <ul>{b.bullets.map((x) => <li key={x}>{x}</li>)}</ul>}
      </div>
      {items.length > 0 && (
        <>
          <div className="cb-study-tabs" role="tablist" aria-label={`${b.title}: what we looked at`}>
            {items.map((it, k) => (
              <button
                key={it.title}
                type="button"
                role="tab"
                aria-selected={k === open}
                className="cb-study-tab"
                onClick={() => setOpen(k)}
              >
                <span className="cb-study-tab-no">{pad2(k + 1)}</span>
                <span>{it.title}</span>
              </button>
            ))}
          </div>
          {item && (
            <div className="cb-study-item" role="tabpanel" key={open}>
              <div className={`cb-study-screens${item.images.length === 1 ? ' is-single' : ''}`}>
                {item.images.map((im) => <img key={im.src} src={im.src} alt={im.alt} loading="lazy" />)}
              </div>
              {item.notes && (
                <ol className="cb-notes">
                  {item.notes.map((n, k) => (
                    <li key={n.title}>
                      <span className="cb-note-no">{pad2(k + 1)}</span>
                      <div>
                        <h5>{n.title}</h5>
                        <p>{n.body}</p>
                      </div>
                    </li>
                  ))}
                </ol>
              )}
            </div>
          )}
        </>
      )}
    </section>
  )
}

/**
 * A journey map: each lane is a row of numbered steps joined by arrows.
 * Lit lanes are inked; the others fade back. The focus step is filled, so a
 * chapter can show where it sits in the bigger journey.
 */
function Journey({ block: b }: { block: Extract<CaseBlock, { kind: 'journey' }> }) {
  const lit = b.lit ?? b.lanes.map((_, i) => i)
  return (
    <section className="cb-journey">
      <Label>{b.label}</Label>
      <div className="cb-journey-scroll">
        {b.lanes.map((lane: CaseLane, i) => (
          <div key={lane.label} className={`cb-lane${lit.includes(i) ? ' is-lit' : ''}`}>
            <div className="cb-lane-head">
              <span className="cb-lane-name">{lane.label}</span>
              {lane.sub && <span className="cb-lane-sub">{lane.sub}</span>}
              <span className="cb-lane-count">{pad2(lane.steps.length)} steps</span>
            </div>
            <ol className="cb-lane-steps">
              {lane.steps.map((st, k) => (
                <li key={st.title + k} className={`cb-step${st.title === b.focus ? ' is-focus' : ''}`}>
                  <span className="cb-step-no">{pad2(k + 1)}</span>
                  <span className="cb-step-title">{st.title}</span>
                  {st.who && <span className="cb-step-who">{st.who}</span>}
                </li>
              ))}
            </ol>
          </div>
        ))}
      </div>
      {b.note && <p className="cb-journey-note">{b.note}</p>}
    </section>
  )
}
