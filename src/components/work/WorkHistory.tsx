import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import type { CSSProperties, KeyboardEvent, ReactNode } from 'react'
import { WORK } from '@/data/work'
import type { WorkEntry } from '@/data/work'
import { useGlassPointer } from '../intro/glass/useGlassPointer'
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion'
import { scrollSlow } from '@/lib/scrollSlow'
import './WorkHistory.css'

/**
 * Work history: a frame that pins to the screen while you scroll through
 * the content of the tab that's open. The tabs are the only way between
 * entries: scrolling never changes the tab.
 *
 * It's a tall section with a sticky frame, not scroll interception: the
 * section is as tall as the open tab's content needs, and the page's own
 * scroll moves that content. So wheels, trackpads, touch, keys and the
 * scrollbar all behave normally. Past the end of the content the page
 * simply ends; scrolling up past its top goes back to the headline.
 *
 * The one guard is on the way in: a flick down from the headline stops
 * with the frame pinned, and a scroll left partway between the headline
 * and the frame finishes the move one way or the other.
 */

const SNAP_IN = 0.3       // how far from the headline toward the work history before it snaps in

/**
 * Two looks for the same section, following the page's Print/Glass switch:
 *   sheet  a printed form: paper, black ink, one red, monospace labels
 *   glass  the intro's Prism glass on the tabs
 */
type Variant = 'sheet' | 'glass'

export const pad2 = (n: number) => String(n).padStart(2, '0')


/** One tab of a pinned frame: an index is added in front of the name */
export interface PinnedTab {
  id: string
  name: string
  /** top-right of the tab: years for a job, a word for a chapter */
  meta: string
  /** "r g b": the tab's glow (Glass) */
  color?: string
}

interface PinnedTabsProps {
  look?: 'print' | 'glass'
  tabs: PinnedTab[]
  /** the section's name, for screen readers */
  label: string
  /** the tab strip's name, for screen readers */
  tabsLabel: string
  /** the tab that's open first */
  initialTab?: number
  /** desktop: what holds still beside the scrolling content (the head column) */
  renderFixed?: (n: number) => ReactNode
  /** the tab's content, which scrolls */
  renderPanel: (n: number, active: boolean) => ReactNode
  className?: string
  /** what the "next" button does on the last tab; without it, the last
      tab has no button */
  lastAction?: { label: string; onClick: () => void }
}

/**
 * The pinned frame with its tab strip: the work history, and the body of
 * every case study. Each page that uses it has a lead-in section above it
 * marked data-handoff-head (the headline, a case study's cover), which the
 * scroll hands off from (App.tsx) and the snap goes back to.
 */
export function PinnedTabs({
  look = 'print',
  tabs,
  label,
  tabsLabel,
  initialTab = 0,
  renderFixed,
  renderPanel,
  className = '',
  lastAction,
}: PinnedTabsProps) {
  const tabsRef = useRef(tabs)
  tabsRef.current = tabs
  const sectionRef = useRef<HTMLElement>(null)
  const bodyRef = useRef<HTMLDivElement>(null)
  const frameRef = useRef<HTMLDivElement>(null)
  const stripRef = useRef<HTMLDivElement>(null)
  const innerRefs = useRef<(HTMLDivElement | null)[]>([])
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([])
  /** how far each tab's content overflows the frame */
  const overflow = useRef<number[]>([])
  const reduceMotion = usePrefersReducedMotion()

  const [active, setActive] = useState(initialTab)
  const activeRef = useRef(initialTab)
  const [height, setHeight] = useState<number | undefined>(undefined)

  const variant: Variant = look === 'glass' ? 'glass' : 'sheet'
  const glass = variant === 'glass'
  useGlassPointer(sectionRef, !reduceMotion && glass)

  /* Where the frame pins: 16px from the top (CSS --pin-top) */
  const pinTop = () => {
    const f = frameRef.current
    return f ? parseFloat(getComputedStyle(f).top) || 16 : 16
  }

  /* Where the pinned stretch starts, in page scroll: the moment the frame
     (16px down the section) reaches its pin. The open tab's content only
     starts moving from here, so the frame arrives with its top margin
     intact. */
  const pinStart = () => {
    const el = sectionRef.current
    return el ? el.getBoundingClientRect().top + window.scrollY + 16 - pinTop() : 0
  }

  /* Map the page's scroll to the open tab's content offset and its line */
  const update = useCallback(() => {
    const p = window.scrollY - pinStart()
    /* In the work history: once the frame's top reaches the header's
       bottom, the header slides away (IntroSequence.css) */
    const root = document.documentElement
    const dockBottom = parseFloat(root.style.getPropertyValue('--dock-bottom')) || 0
    const inWork = root.hasAttribute('data-docked') && p >= -dockBottom
    /* Leaving for the headline: the carousels go back to their first slide,
       so the work history starts fresh next time (the content itself is
       already back at its top) */
    if (!inWork && root.hasAttribute('data-in-work')) {
      sectionRef.current
        ?.querySelectorAll<HTMLElement>('.sh-gallery-track, .sh-panes-track')
        .forEach((t) => {
          /* a looping gallery's first image is its second slide (a copy of the last comes first) */
          const first = t.dataset.loop !== undefined ? t.children[1] as HTMLElement | undefined : undefined
          t.scrollLeft = first ? first.offsetLeft - (t.children[0] as HTMLElement).offsetLeft : 0
        })
    }
    root.toggleAttribute('data-in-work', inWork)
    const i = activeRef.current
    tabsRef.current.forEach((_, n) => {
      const inner = innerRefs.current[n]
      const max = overflow.current[n] ?? 0
      const offset = n === i ? Math.max(0, Math.min(p, max)) : 0
      if (inner) inner.style.transform = `translateY(${-offset}px)`
      /* the open tab's line: how far through its content you are */
      const line = n !== i ? 0 : max ? Math.max(0, Math.min(1, p / max)) : p >= 0 ? 1 : 0
      tabRefs.current[n]?.style.setProperty('--line', line.toFixed(4))
    })
    /* At the end of the open tab's content: the next button rises into view */
    const max = overflow.current[i] ?? 0
    frameRef.current?.toggleAttribute('data-at-end', p >= -2 && p >= max - 2)
  }, [])

  useEffect(() => () => document.documentElement.removeAttribute('data-in-work'), [])

  /* Measure: how far each tab's content overflows the frame; the section
     is as tall as the open one needs */
  const measure = useCallback(() => {
    const body = bodyRef.current
    if (!body) return
    const view = body.clientHeight
    overflow.current = tabsRef.current.map((_, n) => Math.max(0, (innerRefs.current[n]?.scrollHeight ?? 0) - view))
    // The frame's real height (100svh less the gaps, set in CSS)
    const frameH = frameRef.current?.offsetHeight ?? window.innerHeight - 32
    setHeight(frameH + pinTop() + 16 + (overflow.current[activeRef.current] ?? 0))
    update()
  }, [update])

  useLayoutEffect(() => {
    measure()
    const ro = new ResizeObserver(measure)
    if (bodyRef.current) ro.observe(bodyRef.current)
    innerRefs.current.forEach((el) => el && ro.observe(el))
    window.addEventListener('resize', measure)
    return () => {
      ro.disconnect()
      window.removeEventListener('resize', measure)
    }
  }, [measure])

  /* The way in (see the note at the top) */
  useEffect(() => {
    // Where the frame has just pinned, the open tab at its start
    const entry = () => pinStart()
    // A flick down from above that would carry past the entry stops there
    const crossedEntry = (from: number, to: number) => {
      const e = entry()
      return to > from && from < e - 1 && to > e ? e : null
    }

    /* The way out, with friction: a gesture that starts inside the frame
       and pulls up can only drag it down BRAKE px, a strip of the
       headline showing above it. Left there it springs back in; a second
       pull from there carries on to the headline. So one stray swipe or
       flick never leaves the work history. */
    const brake = () => Math.round(Math.min(200, window.innerHeight * 0.24))
    const pastBrake = (from: number, to: number) => {
      const e = entry(), b = e - brake()
      // from down in the content: the flick stops with the content at its top
      if (from > e + 1) return to < e ? e : null
      return from >= e - 1 && to < b ? b : null
    }

    let lastWheel = 0
    let swallowing = false
    let braking = false
    let wheelStart = 0
    const onWheel = (e: WheelEvent) => {
      const now = performance.now()
      if (now - lastWheel > 200) { swallowing = false; braking = false; wheelStart = window.scrollY }   // a pause means a new gesture
      lastWheel = now
      if (e.ctrlKey || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return
      if (braking) {
        // the rest of the pull is held, and the spring back waits for it to end
        if (e.deltaY < 0) { e.preventDefault(); onSettleScroll(); return }
        braking = false                                // turning back down is always free
      }
      if (swallowing) {
        if (e.deltaY > 0) { e.preventDefault(); return }
        swallowing = false                             // turning back up is always free
      }
      const unit = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? window.innerHeight : 1
      const from = window.scrollY
      const to = from + e.deltaY * unit
      const out = e.deltaY < 0 ? pastBrake(wheelStart, to) : null
      if (out !== null) {
        e.preventDefault()
        if (from > out) window.scrollTo(0, out)
        braking = true
        wheelStart = out
        return
      }
      const stop = crossedEntry(from, to)
      if (stop === null) return
      e.preventDefault()
      window.scrollTo(0, stop)
      swallowing = true
    }

    // Touch: momentum after the finger lifts that would carry down past the
    // entry stops there, and holds until it runs out or the finger returns
    let touching = false
    let touchEndY = 0
    let touchEndAt = 0
    let hold: number | null = null
    let touchStartY = 0
    let touchStartAt = 0
    const onTouchStart = () => { touching = true; hold = null; touchStartY = window.scrollY; touchStartAt = performance.now() }
    const onTouchEnd = () => { touching = false; touchEndY = window.scrollY; touchEndAt = performance.now(); hold = null }
    const onScroll = () => {
      // the brake on the way out: a swipe that started inside, and the
      // momentum after it, stop BRAKE px out
      if (touchStartAt && (touching || performance.now() - touchEndAt < 2500)) {
        const out = pastBrake(touchStartY, window.scrollY)
        if (out !== null) { window.scrollTo(0, out); return }
      }
      if (touching || !touchEndAt || performance.now() - touchEndAt > 2500) return
      const y = window.scrollY
      if (hold !== null) {
        if (y > hold) window.scrollTo(0, hold)
        return
      }
      const stop = crossedEntry(touchEndY, y)
      if (stop === null) return
      hold = stop
      window.scrollTo(0, stop)
    }

    // Handoff snap: the stretch between the headline and the pinned frame
    // is never a resting place. Coming down, it snaps in once you're SNAP_IN
    // of the way, else back to the headline; going up, it carries on to the
    // headline.
    let settled = window.scrollY
    let settleTimer = 0
    let snapping = false
    let springing = false
    const head = () => {
      const sc = document.querySelector<HTMLElement>('[data-handoff-head]')
      return sc ? Math.max(0, sc.getBoundingClientRect().top + window.scrollY - (parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--dock-bottom')) || 0)) : 0
    }
    const settle = () => {
      settleTimer = 0
      if (touching) return
      const y = window.scrollY
      const e = entry(), h = Math.min(head(), e - 1)
      if (snapping) { snapping = false; settled = y; return }
      if (y <= h + 1 || y >= e - 1) { settled = y; return }
      const b = e - brake()
      // Pulled from inside and held at the brake: after a beat, back in
      if (settled >= e - 1 && y >= b - 2) {
        if (springing) return
        springing = true
        settleTimer = window.setTimeout(() => {
          settleTimer = 0
          springing = false
          const now = window.scrollY
          if (touching || now < b - 2 || now >= e - 1) return
          snapping = true
          window.scrollTo({ top: e, behavior: reduceMotion ? 'auto' : 'smooth' })
          if (reduceMotion) { snapping = false; settled = e }
        }, 900)
        return
      }
      const t = (y - h) / (e - h)                   // 0 at the headline, 1 pinned
      const fromInside = settled >= b - 2
      const target = fromInside ? h : (t > SNAP_IN ? e : h)
      snapping = true
      window.scrollTo({ top: target, behavior: reduceMotion ? 'auto' : 'smooth' })
      if (reduceMotion) { snapping = false; settled = target }
    }
    const onSettleScroll = () => {
      window.clearTimeout(settleTimer)
      springing = false
      settleTimer = window.setTimeout(settle, 140)
    }

    window.addEventListener('scroll', onSettleScroll, { passive: true })
    window.addEventListener('touchend', onSettleScroll, { passive: true })
    window.addEventListener('wheel', onWheel, { passive: false })
    window.addEventListener('touchstart', onTouchStart, { passive: true })
    window.addEventListener('touchend', onTouchEnd, { passive: true })
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      window.removeEventListener('scroll', onSettleScroll)
      window.removeEventListener('touchend', onSettleScroll)
      window.clearTimeout(settleTimer)
      window.removeEventListener('wheel', onWheel)
      window.removeEventListener('touchstart', onTouchStart)
      window.removeEventListener('touchend', onTouchEnd)
      window.removeEventListener('scroll', onScroll)
    }
  }, [])

  useEffect(() => {
    let frame = 0
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(() => { frame = 0; update() })
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', onScroll)
    }
  }, [update])

  /* Phone strip: the active tab slides to the left edge. Near the end,
     where it can't reach the edge, the strip stops at its end and the tab
     stays where it lands. */
  useEffect(() => {
    const strip = stripRef.current
    const tab = tabRefs.current[active]
    if (!strip || !tab || strip.scrollWidth <= strip.clientWidth) return
    const max = strip.scrollWidth - strip.clientWidth
    const left = strip.scrollLeft + tab.getBoundingClientRect().left - strip.getBoundingClientRect().left
    strip.scrollTo({ left: Math.max(0, Math.min(max, left)), behavior: reduceMotion ? 'auto' : 'smooth' })
  }, [active, reduceMotion])

  /* Open a tab: it shows from the top of its content, with the frame
     pinned (from the headline, the page glides down to it) */
  const go = (n: number) => {
    if (n < 0 || n >= tabsRef.current.length) return
    /* The open tab again: glide its content back to the top */
    if (n === activeRef.current && window.scrollY > pinStart() + 1) {
      const dist = window.scrollY - pinStart()
      scrollSlow(pinStart(), Math.min(1100, 450 + dist * 0.6), reduceMotion)
      return
    }
    activeRef.current = n
    setActive(n)
    measure()
    const top = pinStart()
    if (window.scrollY < top - 1) {
      window.scrollTo({ top, behavior: reduceMotion ? 'auto' : 'smooth' })
    } else {
      window.scrollTo(0, top)
      update()
    }
  }

  const onTabKey = (e: KeyboardEvent<HTMLButtonElement>, n: number) => {
    const next = e.key === 'ArrowRight' ? n + 1 : e.key === 'ArrowLeft' ? n - 1 : -1
    if (next < 0 || next >= tabs.length) return
    e.preventDefault()
    tabRefs.current[next]?.focus()
    go(next)
  }

  return (
    <section
      ref={sectionRef}
      className={`work-history${glass ? ' glass' : ''}${className ? ` ${className}` : ''}`}
      data-variant={variant}
      data-glow={glass ? 'prism' : undefined}
      aria-label={label}
      style={{ height }}
    >
      <div ref={frameRef} className="wh-frame">
        <div ref={stripRef} className="wh-nav" role="tablist" aria-label={tabsLabel}>
          {tabs.map((t, n) => (
            <button
              key={t.id}
              ref={(el) => { tabRefs.current[n] = el }}
              type="button"
              role="tab"
              id={`wh-tab-${t.id}`}
              aria-selected={n === active}
              aria-controls={`wh-panel-${t.id}`}
              tabIndex={n === active ? 0 : -1}
              className={`${glass ? 'grid-cell ' : ''}wh-tab`}
              style={t.color ? ({ '--glow': t.color } as CSSProperties) : undefined}
              onClick={() => go(n)}
              onKeyDown={(e) => onTabKey(e, n)}
            >
              <span className="wh-tab-no">{pad2(n + 1)}</span>
              <span className="wh-tab-name">{t.name}</span>
              <span className="wh-tab-years">{t.meta.replace(/\s*–\s*/g, '–')}</span>
              <span className="wh-tab-line" aria-hidden="true" />
            </button>
          ))}
        </div>

        {/* Previous / next: a bar across the frame's whole width, tucked under
            its bottom edge (clipped by it) until the open tab's content runs
            out, then it rises into view. The first tab has only next, the
            last only previous (plus lastAction, where given). */}
        {(() => {
          const prev = active > 0 ? tabs[active - 1] : null
          const next = active + 1 < tabs.length ? tabs[active + 1] : null
          const fwd = next
            ? { label: next.name, onClick: () => go(active + 1), arrow: '→' }
            : lastAction ? { label: lastAction.label, onClick: lastAction.onClick, arrow: '↓' } : null
          if (!prev && !fwd) return null
          return (
            <nav key={active} className="wh-step" aria-label="Previous and next">
              {prev && (
                <button type="button" className="wh-step-btn is-prev" onClick={() => go(active - 1)}>
                  <span className="wh-step-arrow" aria-hidden="true">←</span>
                  <span className="wh-step-text"><span className="wh-step-k">Previous</span><span className="wh-step-name">{prev.name}</span></span>
                </button>
              )}
              {fwd && (
                <button type="button" className="wh-step-btn is-next" onClick={fwd.onClick}>
                  <span className="wh-step-text"><span className="wh-step-k">{next ? 'Next' : 'Keep reading'}</span><span className="wh-step-name">{fwd.label}</span></span>
                  <span className="wh-step-arrow" aria-hidden="true">{fwd.arrow}</span>
                </button>
              )}
            </nav>
          )
        })()}

        <div ref={bodyRef} className="wh-body">
          {tabs.map((t, n) => (
            <div
              key={t.id}
              id={`wh-panel-${t.id}`}
              role="tabpanel"
              aria-labelledby={`wh-tab-${t.id}`}
              aria-hidden={n !== active}
              className="wh-panel"
              data-state={n === active ? 'active' : n < active ? 'before' : 'after'}
            >
              {/* desktop: the head holds still beside the content, which scrolls */}
              {renderFixed?.(n)}
              <div ref={(el) => { innerRefs.current[n] = el }} className="wh-inner">
                {renderPanel(n, n === active)}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

/**
 * Leaving through a frame: it folds up to its tab strip, like intro 2
 * folding into the header, then down to a 1px line, then fades. Resolves
 * when it's gone (at once with reduced motion).
 */
export function collapseFrame(reduce: boolean): Promise<void> {
  const frame = document.querySelector<HTMLElement>('.work-history .wh-frame')
  const nav = frame?.querySelector<HTMLElement>('.wh-nav')
  if (!frame || !nav || reduce) return Promise.resolve()
  const h0 = frame.offsetHeight
  const hn = nav.offsetHeight + 2
  frame.style.overflow = 'hidden'
  const anim = frame.animate(
    [
      { height: `${h0}px`, opacity: 1, offset: 0 },
      { height: `${hn}px`, opacity: 1, offset: 0.5 },
      { height: `${hn}px`, opacity: 1, offset: 0.6 },
      { height: '1px', opacity: 1, offset: 0.85 },
      { height: '1px', opacity: 0, offset: 1 },
    ],
    { duration: 1100, easing: 'cubic-bezier(0.4, 0, 0.2, 1)', fill: 'forwards' },
  )
  return anim.finished.then(() => undefined, () => undefined)
}

/** The work history: one tab per job */
export function WorkHistory({
  look = 'print',
  initialTab = 0,
  onOpenCase,
}: {
  look?: 'print' | 'glass'
  initialTab?: number
  /** a case study's View more: called once the frame has folded away */
  onOpenCase?: (entry: number, project: number) => void
}) {
  const glass = look === 'glass'
  const reduce = usePrefersReducedMotion()
  const leaving = useRef(false)
  const open = (entry: number, project: number) => {
    if (leaving.current) return
    leaving.current = true
    collapseFrame(reduce).then(() => onOpenCase?.(entry, project))
  }
  return (
    <PinnedTabs
      look={look}
      tabs={WORK.map((w) => ({ id: w.id, name: w.company, meta: w.years, color: w.color }))}
      label="Work history"
      tabsLabel="Where I've worked"
      initialTab={initialTab}
      renderFixed={glass ? undefined : (n) => <SheetFields entry={WORK[n]} index={n} className="sh-fields-fixed" />}
      renderPanel={(n, isActive) => glass
        ? <EntryPlaceholder entry={WORK[n]} />
        : <SheetEntry entry={WORK[n]} index={n} active={isActive} onOpen={(p) => open(n, p)} />}
    />
  )
}

/**
 * The entry's header: the left column of every work-history entry.
 *
 *   ┌───────────────────────────┐
 *   │ 02                2023–24 │  top row: index · period
 *   ├───────────────────────────┤
 *   │    TANDA                  │  title: the company, indented past the index
 *   ├───────────────────────────┤
 *   │ Sole product designer     │  bottom row: role
 *   └───────────────────────────┘
 *   Description…
 *
 * On desktop it sits still beside the scrolling work (sh-fields-fixed);
 * on phones it comes first, inside the scroll (sh-fields-inline).
 */
function SheetFields({ entry, index, className = '' }: { entry: WorkEntry; index: number; className?: string }) {
  const period = entry.years.replace(/\s*–\s*/g, '–')
  return (
    <aside className={`sh-fields ${className}`.trim()}>
      <header className="sh-head">
        <div className="sh-head-row sh-head-top">
          <span className="sh-index">{pad2(index + 1)}</span>
          <span className="sh-period">{period}</span>
        </div>
        <h2 className="sh-name">{entry.company}</h2>
        <div className="sh-head-row sh-head-bottom">
          <span className="sh-role">{entry.role}</span>
        </div>
      </header>
      <SheetPanes entry={entry} split={className.includes('sh-fields-fixed')} />
    </aside>
  )
}

/**
 * The description and the key wins, as slides: the description first,
 * then one slide per win, each in the description's own box and all the
 * same size (the tallest one's). Swipe (or scroll sideways) between them;
 * the dots under the boxes show which is up, and switch on tap.
 */
function SheetPanes({ entry, split = false }: { entry: WorkEntry; split?: boolean }) {
  const trackRef = useRef<HTMLDivElement>(null)
  const [pane, setPane] = useState(0)
  const step = (t: HTMLElement) => {
    const first = t.children[0] as HTMLElement | undefined
    const second = t.children[1] as HTMLElement | undefined
    return first && second ? second.offsetLeft - first.offsetLeft : t.clientWidth
  }
  const onScroll = () => {
    const t = trackRef.current
    if (t) setPane(Math.round(t.scrollLeft / (step(t) || 1)))
  }
  const go = (n: number) => {
    const t = trackRef.current
    t?.scrollTo({ left: n * step(t), behavior: 'smooth' })
  }
  /* Desktop (split): the description stands on its own, and the carousel
     under it holds only the key wins. Phones: one carousel, description
     first. */
  const slides = (split ? 0 : 1) + entry.wins.length
  const winOffset = split ? 0 : 1
  return (
    <div className={`sh-panes${split ? ' is-split' : ''}`}>
      {split && <p className="sh-desc">{entry.description}</p>}
      <div className="sh-panes-track" ref={trackRef} onScroll={onScroll}>
        {!split && (
          <div className="sh-pane">
            <p className="sh-desc">{entry.description}</p>
          </div>
        )}
        {entry.wins.map((w, i) => (
          <div className="sh-pane" key={i}>
            <div className="sh-desc sh-win" aria-label={`Key win ${i + 1} of ${entry.wins.length}`}>
              <span className="sh-win-label">Key win {pad2(i + 1)}</span>
              <span className="sh-win-figure">{w.figure}</span>
              <span className="sh-win-text">{w.text}</span>
            </div>
          </div>
        ))}
      </div>
      <div className="sh-dots" role="tablist" aria-label="About and key wins">
        {Array.from({ length: slides }, (_, n) => (
          <button
            key={n}
            type="button"
            role="tab"
            aria-label={n < winOffset ? 'About' : `Key win ${n - winOffset + 1}`}
            aria-selected={pane === n}
            onClick={() => go(n)}
          />
        ))}
      </div>
    </div>
  )
}

/**
 * Sheet entry, still placeholder copy: the work, featured project first.
 * On phones the entry's fields come first, inside the scroll (on desktop
 * they sit still beside it: SheetFields, outside the scrolling part).
 */
function SheetEntry({ entry, index, active, onOpen }: { entry: WorkEntry; index: number; active: boolean; onOpen: (project: number) => void }) {
  const slides = entry.gallery ?? entry.projects.map((p) => ({ src: p.media, caption: p.title }))
  return (
    <article className="sh-entry">
      <SheetFields entry={entry} index={index} className="sh-fields-inline" />
      <div className="sh-work">
        <EntryGallery slides={slides} playing={active} />
        <section className="sh-featured" aria-label="Featured work">
          <h3 className="sh-section-label">Featured work</h3>
          {/* Each project in the index motif of the tabs and the entry head:
                ┌──────────┬──────────────────────────────────┐
                │          │ 01            RESTAURANT OPS · 0→1│  index · tag
                │  image   │    Mise                          │  title, indented
                │          │    A line or two on the project. │
                │          │    [ View more            → ]    │
                └──────────┴──────────────────────────────────┘ */}
          <ol className="fw-list">
            {entry.projects.map((p, k) => (
              <li key={p.id} className="fw-item">
                <div className="fw-media">
                  {p.media
                    ? <span className="sh-thumb fw-thumb"><img src={p.media} alt="" /></span>
                    : <span className="sh-thumb fw-thumb sh-thumb-empty" aria-hidden="true">Image TBD</span>}
                </div>
                <div className="fw-text">
                  <div className="sh-head-row fw-top">
                    <span className="sh-index">{pad2(k + 1)}</span>
                    <span className="sh-period">{p.tag}</span>
                  </div>
                  <h4 className="fw-title">{p.title}</h4>
                  <p className="fw-summary">{p.summary ?? 'Placeholder: a line or two on what this project was and what you did on it.'}</p>
                  <button type="button" className="fw-more" onClick={() => onOpen(k)}>
                    <span>View more</span>
                    <span className="fw-more-arrow" aria-hidden="true">&rarr;</span>
                  </button>
                </div>
              </li>
            ))}
          </ol>
        </section>
      </div>
    </article>
  )
}

/**
 * The entry's image carousel, at the top of its content: one image per
 * slide, swiped (or scrolled sideways), with dots under it and, on
 * desktop, arrows beside the dots.
 */
const GALLERY_MS = 4000   // how long each image shows before the carousel moves on

export function EntryGallery({ slides, playing }: { slides: { src?: string; poster?: string; caption: string }[]; playing: boolean }) {
  const trackRef = useRef<HTMLDivElement>(null)
  const n = slides.length
  const loop = n > 1
  /* A continuous loop: a copy of the last image sits before the first and a
     copy of the first after the last. Moving on from the last slides on
     into the copy of the first, then the track quietly jumps to the real
     first (they look the same), and the same going back. So it never runs
     back through the set. */
  const shown = loop ? [slides[n - 1], ...slides, slides[0]] : slides
  const pos = useRef(loop ? 1 : 0)        // which shown slide is up
  const [at, setAt] = useState(0)         // which real slide is up
  /* Autoscroll: on to the next image every GALLERY_MS. Only for the tab
     that's showing, and it holds while you point at it, focus it or touch
     it (and for a while after a swipe). Off with reduced motion. */
  const reduce = usePrefersReducedMotion()
  const [held, setHeld] = useState(false)
  const resumeRef = useRef(0)
  const auto = playing && !held && !reduce && loop
  const step = (t: HTMLElement) => {
    const a = t.children[0] as HTMLElement | undefined
    const b = t.children[1] as HTMLElement | undefined
    return a && b ? b.offsetLeft - a.offsetLeft : t.clientWidth
  }
  const place = (p: number) => {
    const t = trackRef.current
    if (!t) return
    pos.current = p
    t.scrollTo({ left: p * step(t), behavior: 'auto' })
  }
  /* Start on the real first image, and stay on the same one through resizes */
  useLayoutEffect(() => {
    const t = trackRef.current
    if (!t) return
    place(pos.current)
    const ro = new ResizeObserver(() => place(pos.current))
    ro.observe(t)
    return () => ro.disconnect()
  }, [])   // eslint-disable-line react-hooks/exhaustive-deps
  const go = (p: number) => {
    const t = trackRef.current
    if (!t) return
    t.scrollTo({ left: p * step(t), behavior: reduce ? 'auto' : 'smooth' })
  }
  useEffect(() => {
    if (!auto) return
    const t = window.setTimeout(() => go(pos.current + 1), GALLERY_MS)
    return () => window.clearTimeout(t)
  }, [auto, at])   // eslint-disable-line react-hooks/exhaustive-deps
  const hold = () => { window.clearTimeout(resumeRef.current); setHeld(true) }
  const release = (after = 0) => {
    window.clearTimeout(resumeRef.current)
    resumeRef.current = window.setTimeout(() => setHeld(false), after)
  }
  useEffect(() => () => window.clearTimeout(resumeRef.current), [])
  /* Track the slide that's up; once the track settles on a copy, jump to
     the real one */
  const settleRef = useRef(0)
  const onScroll = () => {
    const t = trackRef.current
    if (!t) return
    const p = Math.round(t.scrollLeft / (step(t) || 1))
    pos.current = p
    setAt(loop ? (p - 1 + n) % n : p)
    window.clearTimeout(settleRef.current)
    settleRef.current = window.setTimeout(() => {
      if (!loop) return
      const q = Math.round(t.scrollLeft / (step(t) || 1))
      if (q === 0) place(n)
      else if (q === n + 1) place(1)
    }, 120)
  }
  useEffect(() => () => window.clearTimeout(settleRef.current), [])
  return (
    <section
      className="sh-gallery"
      aria-roledescription="carousel"
      aria-label="Images"
      data-auto={auto || undefined}
      style={{ '--gallery-ms': `${GALLERY_MS}ms` } as CSSProperties}
      onPointerEnter={(e) => { if (e.pointerType === 'mouse') hold() }}
      onPointerLeave={(e) => { if (e.pointerType === 'mouse') release() }}
      onTouchStart={hold}
      onTouchEnd={() => release(6000)}
      onFocus={hold}
      onBlur={() => release()}
    >
      <div className="sh-gallery-track" ref={trackRef} onScroll={onScroll} data-loop={loop || undefined}>
        {shown.map((sl, i) => {
          const k = loop ? (i - 1 + n) % n : i
          const copy = loop && (i === 0 || i === n + 1)
          return (
            <figure className="sh-gallery-slide" key={i} aria-label={`${k + 1} of ${n}`} aria-hidden={copy || undefined}>
              <div className={`sh-plate${sl.src ? '' : ' sh-plate-empty'}`}>
                {sl.src
                  ? /\.(mp4|webm)$/i.test(sl.src)
                    ? <video src={sl.src} poster={sl.poster} autoPlay muted loop playsInline preload="metadata" />
                    : <img src={sl.src} alt="" />
                  : <span>Image TBD</span>}
              </div>
              <figcaption>
                <span className="sh-gallery-no">{pad2(k + 1)}/{pad2(n)}</span>
                <span>{sl.caption}</span>
              </figcaption>
            </figure>
          )
        })}
      </div>
      {loop && (
        <div className="sh-gallery-nav">
          <button type="button" className="sh-gallery-arrow" aria-label="Previous image" onClick={() => go(pos.current - 1)}>←</button>
          <div className="sh-dots" role="tablist" aria-label="Images">
            {slides.map((sl, k) => (
              <button key={k === at ? `on-${at}` : k} type="button" role="tab" aria-label={sl.caption} aria-selected={at === k} onClick={() => go(k + 1)} />
            ))}
          </div>
          <button type="button" className="sh-gallery-arrow" aria-label="Next image" onClick={() => go(pos.current + 1)}>→</button>
        </div>
      )}
    </section>
  )
}

/** Stand-in content until the entry layout is designed. */
function EntryPlaceholder({ entry }: { entry: WorkEntry }) {
  const [lead, ...rest] = entry.projects
  return (
    <article className="wh-entry">
      <header className="wh-entry-head">
        <h2>{entry.company}</h2>
        <p>{entry.role} · {entry.years}</p>
        <span className="wh-note">Placeholder content: layout to come</span>
      </header>
      <figure className="wh-feature">
        {lead.media && <img src={lead.media} alt="" />}
        <figcaption>
          <span className="wh-proj-title">{lead.title}</span>
          <span className="wh-proj-tag">{lead.tag}</span>
        </figcaption>
      </figure>
      {rest.length > 0 && (
        <div className="wh-more">
          {rest.map((p) => (
            <figure key={p.id} className="wh-card">
              {p.media && <img src={p.media} alt="" />}
              <figcaption>
                <span className="wh-proj-title">{p.title}</span>
                <span className="wh-proj-tag">{p.tag}</span>
              </figcaption>
            </figure>
          ))}
        </div>
      )}
    </article>
  )
}

export default WorkHistory
