import { InViewVideo } from '../media/InViewVideo'
import { LIVE } from '../showcase/live'
import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'

import { CASES } from '@/data/cases'
import type { WorkEntry, WorkProject } from '@/data/work'
import './QuickLook.css'

const pad2 = (n: number) => String(n).padStart(2, '0')
const isVideo = (src?: string) => !!src && /\.(mp4|webm)$/i.test(src)

/**
 * An entry's work, in two tiers:
 *  - the featured project, as one large card. It always opens its case
 *    study (placeholder chapters until its own is written).
 *  - everything else, as a grid of smaller tiles headed "More from …",
 *    each opening its Quick look: a panel inside the frame with the media,
 *    a few sentences and the basics, without leaving the page.
 */
export function WorkCards({ entry, onCase }: { entry: WorkEntry; onCase: (project: number) => void }) {
  const [open, setOpen] = useState<number | null>(null)
  const hostRef = useRef<HTMLDivElement>(null)
  const lead = Math.max(0, entry.projects.findIndex((p) => p.featured))
  const featured = entry.projects[lead]
  const rest = entry.projects.map((p, k) => ({ p, k })).filter(({ k }) => k !== lead)
  // the featured project always opens a case study (placeholder chapters
  // until its own is written); the rest only when they have one
  const hasCase = (p: WorkProject) => !!p.featured || !!CASES[p.id]

  const openProject = (k: number) => {
    const p = entry.projects[k]
    if (hasCase(p)) onCase(k)
    else if (p.quick) setOpen(k)
  }

  return (
    <div ref={hostRef} className="wc">
      <section className="wc-feature" aria-label={hasCase(featured) ? 'Case study' : 'Featured'}>
        <h3 className="sh-section-label">{hasCase(featured) ? 'Case study' : 'Featured'}</h3>
        <button type="button" className="wc-card" onClick={() => openProject(lead)}>
          <span className="wc-card-media"><Thumb p={featured} /></span>
          <span className="wc-card-text">
            <span className="sh-head-row">
              <span className="sh-index">01</span>
              <span className="sh-period">{featured.tag}</span>
            </span>
            <span className="wc-card-title">{featured.title}</span>
            {(featured.summary ?? CASES[featured.id]?.summary) && (
              <span className="wc-card-sum">{featured.summary ?? CASES[featured.id]?.summary}</span>
            )}
            <span className="wc-go">
              <span>{hasCase(featured) ? 'Read the case study' : 'Quick look'}</span>
              <span aria-hidden="true">{hasCase(featured) ? '→' : '↗'}</span>
            </span>
          </span>
        </button>
      </section>

      {rest.length > 0 && (
        <section className="wc-more" aria-label={`More from ${entry.company}`}>
          <h3 className="sh-section-label">More from {entry.company}</h3>
          <ul className="wc-grid">
            {rest.map(({ p, k }, i) => (
              <li key={p.id}>
                <button type="button" className="wc-tile" onClick={() => openProject(k)}>
                  <span className="wc-tile-media"><Thumb p={p} /></span>
                  <span className="wc-tile-text">
                    <span className="sh-head-row">
                      <span className="sh-index">{pad2(i + 2)}</span>
                      <span className="wc-kind">{hasCase(p) ? 'Case study →' : 'Quick look ↗'}</span>
                    </span>
                    <span className="wc-tile-title">{p.title}</span>
                    <span className="wc-tile-tag">{p.tag}</span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}

      {open !== null && entry.projects[open]?.quick && (
        <QuickLookPanel
          host={hostRef.current}
          entry={entry}
          index={open}
          onClose={() => setOpen(null)}
          onStep={(d) => {
            // move to the previous or next project that has a Quick look
            const ks = entry.projects.map((p, k) => (p.quick && !hasCase(p) ? k : -1)).filter((k) => k >= 0)
            const at = ks.indexOf(open)
            setOpen(ks[(at + d + ks.length) % ks.length])
          }}
        />
      )}
    </div>
  )
}

/**
 * A card's or tile's picture, which comes alive while it's pointed at:
 *  - when the project has a clip (its own preview, or the first video in
 *    its Quick look), the clip fades in over the still and plays, from the
 *    start each time; on touch screens, with no hover, it plays while the
 *    tile is well in view;
 *  - otherwise the still drifts, slowly zooming and panning (CSS).
 * The clip loads only when first wanted. Reduced motion keeps the still.
 */
function Thumb({ p }: { p: WorkProject }) {
  const clip = p.live ? undefined : p.preview ?? p.quick?.media.find((m) => isVideo(m.src))?.src
  const boxRef = useRef<HTMLSpanElement>(null)
  const vidRef = useRef<HTMLVideoElement>(null)
  const [live, setLive] = useState(false)

  useEffect(() => {
    const box = boxRef.current
    const host = box?.closest('button')
    if (!box || !host || !clip) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const v = vidRef.current!
    let on = false
    const start = () => {
      if (on) return
      on = true
      if (!v.src) v.src = clip
      try { v.currentTime = 0 } catch { /* not loaded yet */ }
      v.play().then(() => { if (on) setLive(true) }).catch(() => {})
    }
    const stop = () => {
      on = false
      setLive(false)
      v.pause()
    }
    if (window.matchMedia('(hover: hover)').matches) {
      host.addEventListener('pointerenter', start)
      host.addEventListener('pointerleave', stop)
      host.addEventListener('focus', start)
      host.addEventListener('blur', stop)
      return () => {
        host.removeEventListener('pointerenter', start)
        host.removeEventListener('pointerleave', stop)
        host.removeEventListener('focus', start)
        host.removeEventListener('blur', stop)
        v.pause()
      }
    }
    // touch: the thumb on the card is the hover. Plays while it's pressed;
    // lifting it, or scrolling away (which cancels the press), stops it.
    // Nothing plays on its own, so a column of cards never runs at once.
    const down = (e: PointerEvent) => { if (e.pointerType !== 'mouse') start() }
    host.addEventListener('pointerdown', down)
    host.addEventListener('pointerup', stop)
    host.addEventListener('pointercancel', stop)
    host.addEventListener('pointerleave', stop)
    return () => {
      host.removeEventListener('pointerdown', down)
      host.removeEventListener('pointerup', stop)
      host.removeEventListener('pointercancel', stop)
      host.removeEventListener('pointerleave', stop)
      v.pause()
    }
  }, [clip])

  const Live = p.live && LIVE[p.live]
  if (Live) return <span className="wc-thumb wc-live"><Live label={`${p.title}, drawn live`} /></span>
  if (!p.media) return <span className="wc-empty">Image TBD</span>
  return (
    <span ref={boxRef} className={`wc-thumb${clip ? ' has-clip' : ''}${live ? ' is-live' : ''}`}>
      <img src={p.media} alt="" />
      {clip && <video ref={vidRef} muted loop playsInline preload="none" aria-hidden="true" />}
    </span>
  )
}

/**
 * A Quick look's media, all at once: a mosaic in two columns, the first
 * piece across both. Clips play, muted and looping, while they're on
 * screen in the panel, and rest when scrolled away (stills under reduced
 * motion). Each piece keeps its caption under it.
 */
function QlMosaic({ slides }: { slides: { src?: string; poster?: string; caption: string }[] }) {
  const ref = useRef<HTMLDivElement>(null)
  return (
    <div ref={ref} className={`ql-mosaic${slides.length === 1 ? ' is-single' : ''}`}>
      {slides.map((m, i) => (
        <figure key={i} className="ql-piece">
          <span className="ql-piece-media">
            {isVideo(m.src)
              ? <InViewVideo src={m.src!} poster={m.poster} label={m.caption} />
              : m.src ? <img src={m.src} alt={m.caption} loading="lazy" /> : <span className="wc-empty">{m.caption}</span>}
          </span>
          <figcaption className="ql-piece-cap"><span>{pad2(i + 1)}</span>{m.caption}</figcaption>
        </figure>
      ))}
    </div>
  )
}

/**
 * The Quick look itself. It covers the frame's content (below the tabs),
 * so the reader stays inside the work history: media on the left, the
 * words on the right (stacked on phones). Esc, ✕ or a click outside the
 * panel's content closes it; ← and → step through the entry's other
 * Quick looks. Scrolling inside it stays inside it.
 */
function QuickLookPanel({ host, entry, index, onClose, onStep }: {
  host: HTMLElement | null
  entry: WorkEntry
  index: number
  onClose: () => void
  onStep: (d: number) => void
}) {
  const p = entry.projects[index]
  const q = p.quick!
  const panelRef = useRef<HTMLDivElement>(null)
  const closeRef = useRef<HTMLButtonElement>(null)
  const frame = host?.closest('.wh-frame') as HTMLElement | null
  const [leaving, setLeaving] = useState(false)

  // It rises from the bottom of the frame and pushes the work history's
  // tabs up out of view as it comes (.ql-open on the frame); closing plays
  // that backwards (the panel drops away, the tabs come back down) and only
  // then unmounts.
  const close = () => {
    if (leaving) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { onClose(); return }
    setLeaving(true)
    frame?.classList.remove('ql-open')
    window.setTimeout(onClose, 460)
  }
  useEffect(() => {
    if (!frame) return
    // on a phone the frame can sit partly above the screen (the footer
    // pulled up under it): bring its top into view, so the panel's bar shows.
    // Phones don't turn the tabs by page scroll, so this changes nothing else.
    if (window.matchMedia('(max-width: 760px)').matches) {
      const t = frame.getBoundingClientRect().top
      if (t < 0) window.scrollBy({ top: t, behavior: 'smooth' })
    }
    // next frame, so the tabs' transition runs alongside the panel's rise
    const id = requestAnimationFrame(() => frame.classList.add('ql-open'))
    return () => { cancelAnimationFrame(id); frame.classList.remove('ql-open') }
  }, [frame])

  useEffect(() => {
    if (frame) frame.scrollTop = 0      // the frame clips, but a focus jump can still scroll it
    // focus moves into the panel only for keyboard users (no ring on a click)
    if (document.activeElement && (document.activeElement as HTMLElement).matches(':focus-visible')) closeRef.current?.focus({ preventScroll: true })
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close()
      else if (e.key === 'ArrowRight') onStep(1)
      else if (e.key === 'ArrowLeft') onStep(-1)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose, onStep, frame, leaving])

  // keep scrolling inside the panel: the page underneath is what turns the
  // work history's tabs, so a scroll that leaked out would change the tab
  useEffect(() => {
    const el = panelRef.current
    if (!el) return
    // on wider screens the media and the words are their own scrolls: the
    // wheel goes to the column under the pointer, else to the panel
    const scroller = (t: EventTarget | null) => {
      const col = (t as Element | null)?.closest?.('.ql-media, .ql-text') as HTMLElement | null
      return col && col.scrollHeight > col.clientHeight + 1 ? col : el
    }
    const onWheel = (e: WheelEvent) => {
      e.preventDefault()
      e.stopPropagation()   // the work history's own wheel handler sits on window
      const s = scroller(e.target)
      if (s === el && getComputedStyle(el).overflowY === 'hidden') return
      s.scrollTop += e.deltaY
    }
    let y0 = 0
    const onTouchStart = (e: TouchEvent) => { y0 = e.touches[0]?.clientY ?? 0 }
    const onTouchMove = (e: TouchEvent) => {
      const y = e.touches[0]?.clientY ?? y0
      const down = y > y0
      const atTop = el.scrollTop <= 0
      const atEnd = el.scrollTop + el.clientHeight >= el.scrollHeight - 1
      if ((down && atTop) || (!down && atEnd)) e.preventDefault()
    }
    el.addEventListener('wheel', onWheel, { passive: false })
    el.addEventListener('touchstart', onTouchStart, { passive: true })
    el.addEventListener('touchmove', onTouchMove, { passive: false })
    return () => {
      el.removeEventListener('wheel', onWheel)
      el.removeEventListener('touchstart', onTouchStart)
      el.removeEventListener('touchmove', onTouchMove)
    }
  }, [index])

  if (!frame) return null
  const slides = q.media.length ? q.media : [{ caption: p.title }]

  return createPortal(
    <div
      ref={panelRef}
      className={`ql${leaving ? ' is-leaving' : ''}`}
      role="dialog"
      aria-modal="true"
      aria-label={`${p.title}, quick look`}
      onClick={(e) => { if (e.target === e.currentTarget) close() }}
    >
      <div className="ql-bar">
        <button type="button" className="ql-btn" onClick={() => onStep(-1)} aria-label="Previous quick look">←</button>
        <button type="button" className="ql-btn" onClick={() => onStep(1)} aria-label="Next quick look">→</button>
        <button ref={closeRef} type="button" className="ql-btn ql-close" onClick={close}>
          <span>Close</span><span aria-hidden="true">✕</span>
        </button>
      </div>
      <div key={index} className="ql-inner">
        <div className="ql-text">
          <div className="sh-head-row">
            <span className="sh-index">Quick look</span>
            <span className="sh-period">{entry.company}</span>
          </div>
          <h3 className="ql-title">{p.title}</h3>
          <p className="ql-meta">{q.meta}</p>
          {q.body.map((t, i) => <p key={i} className="ql-body">{t}</p>)}
          {q.link && (
            <a className="ql-link" href={q.link.href} target="_blank" rel="noreferrer">
              <span>{q.link.label}</span><span aria-hidden="true">↗</span>
            </a>
          )}
        </div>
        <div className="ql-media">
          <QlMosaic slides={slides} />
        </div>
      </div>
    </div>,
    frame,
  )
}
