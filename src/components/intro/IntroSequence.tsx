import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { Intro1 } from './Intro1'
import { Intro2 } from './Intro2'
import { LayeredLogo } from './LayeredLogo'
import { openPanel } from '@/data/contact'
import { useTheme } from '@/hooks/useTheme'
import type { Theme } from '@/hooks/useTheme'
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion'
import { GlassWall } from './glass/GlassWall'
import { useGlassPointer } from './glass/useGlassPointer'
import { useGlassFocus } from './glass/useGlassFocus'
import { useMediaQuery } from '@/hooks/useMediaQuery'
import { GlowLab, useGlowVariant } from './glass/GlowLab'
import './IntroSequence.css'
// Last, so the glass layer overrides the V3 cell styles it sits on.
import './glass/glass.css'
import './mobile.css'

/**
 * The intro is drawn on a fixed 1200px grid. Every dimension below is in that
 * grid's own units; the whole stage is scaled to fit the viewport, so the
 * layout never has to reflow.
 */
const STAGE_WIDTH = 1200
const PANEL_HEIGHT = 600
const NAV_HEIGHT = 64
const LOGO_CELL = { width: 450, height: 150 }
const STAGE_HEIGHT = PANEL_HEIGHT + NAV_HEIGHT

type Phase = 'initial' | 'expandX' | 'expandY' | 'intro1' | 'intro2' | 'navigating'

const FRAME: Record<Phase, { width: number; height: number }> = {
  initial:    { width: LOGO_CELL.width, height: LOGO_CELL.height },
  expandX:    { width: STAGE_WIDTH,     height: LOGO_CELL.height },
  expandY:    { width: STAGE_WIDTH,     height: PANEL_HEIGHT },
  intro1:     { width: STAGE_WIDTH,     height: PANEL_HEIGHT },
  intro2:     { width: STAGE_WIDTH,     height: STAGE_HEIGHT },
  navigating: { width: STAGE_WIDTH,     height: NAV_HEIGHT },   // docked: the bar alone, as the header
}

/** How far the inner track slides for each phase, in grid units. */
const TRACK_Y: Record<Phase, number> = {
  initial: 0,
  expandX: 0,
  expandY: 0,
  intro1: 0,
  intro2: -PANEL_HEIGHT,
  navigating: -PANEL_HEIGHT * 2,
}

const EXPAND_X_HOLD_MS = 900   // 600ms width animation + 300ms beat
const EXPAND_Y_HOLD_MS = 600
/** Gap between the docked header and the top of the screen, in px. */
const DOCK_TOP = 16

const MOBILE_QUERY = '(max-width: 760px)'
/** Phones: how long the logo shows alone before the frame opens (a tap opens it sooner) */
const M_LOGO_HOLD_MS = 1500

/**
 * Phone grid helpers: sizes the square rows to the screen (--m-row) and the
 * scale for art drawn for 150px cells (--k1, --k2), and lets cells rise in
 * (.is-in) as they scroll on screen, a few at a time.
 */
function useMobileGrid(root: React.RefObject<HTMLElement | null>, enabled: boolean, reduceMotion: boolean) {
  useLayoutEffect(() => {
    const el = root.current
    if (!el || !enabled) return
    const GAP = 8      // --glass-gap: each cell has half of it on every side
    const PAGE = 8     // the page's side padding
    /* Square cells: one size, T, for every column and every row. T is the
       largest square that lets 4 columns fit the width and panel 1's 7 rows
       fit the screen's height (measured from the laid-out grid, since the
       looks space cells differently). The frame then hugs the grid, and the
       panels' heights (--h1, --h2) tell the track how far to slide. */
    const size = () => {
      const s1 = el.querySelector<HTMLElement>('.intro1-section')
      const s2 = el.querySelector<HTMLElement>('.intro2-section')
      const frame = el.querySelector<HTMLElement>('.view-container')
      if (!s1 || !s2 || !frame) return
      const cs = getComputedStyle(s1)
      const gap = parseFloat(cs.columnGap) || 0
      const padX = (parseFloat(cs.paddingLeft) || 0) + (parseFloat(cs.paddingRight) || 0)
      const padY = (parseFloat(cs.paddingTop) || 0) + (parseFloat(cs.paddingBottom) || 0)
      const border = (parseFloat(getComputedStyle(frame).borderTopWidth) || 0) * 2
      const byWidth = (window.innerWidth - PAGE * 2 - border - padX - gap * 3) / 4
      const byHeight = (window.innerHeight - PAGE * 2 - border - padY - gap * 6) / 7
      const t = Math.floor(Math.min(byWidth, byHeight) * 100) / 100
      el.style.setProperty('--m-col', `${t}px`)
      el.style.setProperty('--m-row', `${t}px`)
      el.style.setProperty('--k1', ((t - GAP) / 150).toFixed(3))
      el.style.setProperty('--k2', ((t * 2 - GAP) / 150).toFixed(3))
      el.style.setProperty('--h1', `${s1.offsetHeight}px`)
      /* The opening frames: the logo alone (two columns, one row), then
         the full width (logo and nkle.design), then the whole panel */
      const logo = s1.querySelector<HTMLElement>('.svg-cell')
      const word = s1.querySelector<HTMLElement>('.text-r1')
      if (logo && word) {
        const sr = s1.getBoundingClientRect(), lr = logo.getBoundingClientRect(), wr = word.getBoundingClientRect()
        const edge = sr.right - wr.right            // the grid's padding past the last column
        el.style.setProperty('--w1', `${sr.width}px`)
        el.style.setProperty('--w-logo', `${lr.right - sr.left + edge}px`)
        el.style.setProperty('--h-row1', `${lr.bottom - sr.top + edge}px`)
      }
      el.style.setProperty('--h2', `${s2.offsetHeight}px`)
    }
    size()
    window.addEventListener('resize', size)
    /* Re-measure when the look's spacing lands (or fonts swap) after the
       first pass; the frame animates only once the sizes have settled */
    const ro = new ResizeObserver(() => size())
    const s1el = el.querySelector<HTMLElement>('.intro1-section')
    if (s1el) ro.observe(s1el)
    const ready = window.setTimeout(() => { size(); el.dataset.ready = '' }, 200)

    const cells = Array.from(el.querySelectorAll<HTMLElement>('.grid-cell'))
    if (reduceMotion) {
      cells.forEach((c) => c.classList.add('is-in'))
      return () => { window.removeEventListener('resize', size); ro.disconnect(); window.clearTimeout(ready) }
    }
    const io = new IntersectionObserver((entries) => {
      let n = 0
      for (const e of entries) {
        if (!e.isIntersecting) continue
        const c = e.target as HTMLElement
        c.style.setProperty('--in-delay', `${n++ * 70}ms`)
        c.classList.add('is-in')
        io.unobserve(c)
      }
    }, { rootMargin: '0px 0px -8% 0px' })
    cells.forEach((c) => io.observe(c))
    return () => {
      window.removeEventListener('resize', size)
      io.disconnect()
      ro.disconnect()
      window.clearTimeout(ready)
    }
  }, [root, enabled, reduceMotion])
}

/**
 * The nav's buttons, each the full height of the bar and ruled off from its
 * neighbour. About and Contact open the site panel (SitePanel).
 */
function NavLinks({ onWork, workActive = false }: { onWork: () => void; workActive?: boolean }) {
  return (
    <div className="intro-nav-links">
      {/* Work is the page you're on once the bar is the header: the
          headline, the work history and the case studies all sit in it */}
      <button type="button" onClick={onWork} aria-current={workActive ? 'page' : undefined}>Work</button>
      <button type="button" onClick={() => openPanel('about')}>About</button>
      <button type="button" onClick={() => openPanel('contact')}>Contact</button>
    </div>
  )
}

const THEMES: { id: Theme; label: string }[] = [
  { id: 'light', label: 'Light' },
  { id: 'dark', label: 'Dark' },
]

/**
 * The header's left end. Docked, the logo is a button: it lights on hover,
 * inverts while open, and opens the theme selector beside it (Light /
 * Dark, each a cell like the nav buttons with a swatch). Elsewhere it's
 * just the logo.
 */
function HeaderStart({ docked }: { docked: boolean }) {
  const [theme, setTheme] = useTheme()
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => { if (!docked) setOpen(false) }, [docked])
  useEffect(() => {
    if (!open) return
    const onDown = (e: PointerEvent) => { if (!ref.current?.contains(e.target as Node)) setOpen(false) }
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false) }
    document.addEventListener('pointerdown', onDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('pointerdown', onDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])
  if (!docked) return <LayeredLogo size="small" />
  return (
    <div ref={ref} className={`intro-nav-start${open ? ' is-open' : ''}`}>
      <button
        type="button"
        className="intro-nav-home"
        aria-label="Theme"
        aria-expanded={open}
        aria-controls="theme-picker"
        onClick={() => setOpen((o) => !o)}
      >
        <LayeredLogo size="small" />
      </button>
      <div id="theme-picker" className="theme-picker" role="radiogroup" aria-label="Theme" inert={!open || undefined}>
        {THEMES.map((t) => (
          <button
            key={t.id}
            type="button"
            role="radio"
            aria-checked={theme === t.id}
            className="theme-option"
            data-theme-option={t.id}
            onClick={() => { setTheme(t.id); setOpen(false) }}
          >
            <span className="theme-swatch" aria-hidden="true" />
            <span>{t.label}</span>
          </button>
        ))}
      </div>
    </div>
  )
}

/** The header's square button, at its left end before the logo, filled in ink: ↑ back to the intro, or ← back from a case study */
function UpButton({ inCase, onUp }: { inCase: boolean; onUp: () => void }) {
  return (
    <button
      type="button"
      className="intro-nav-up"
      aria-label={inCase ? 'Back to the work history' : 'Back to the intro'}
      onClick={onUp}
    >
      <span aria-hidden="true">{inCase ? '\u2190' : '\u2191'}</span>
    </button>
  )
}

export interface IntroSequenceProps {
  /** Work was pressed: show the rest of the site under the docked header. */
  onEnter?: () => void
  /** The header's logo was pressed: back to the intro. */
  onBack?: () => void
  /** Work in the docked header: return true when the page handled it (a case study goes back to the work page) */
  onWork?: () => boolean
  /** a case study is open: the header's square button goes back (←) instead of up to the intro (↑) */
  inCase?: boolean
  /** the header's ← on a case study */
  onCaseBack?: () => void
}

/**
 * The intro never scrolls inside itself. Its frame clips the panels, and
 * the panels move by transforms, but a browser will still scroll a clipped
 * box to bring something into view (a tapped or focused button, a find-in-
 * page), which shifts what the frame shows, most visibly in the docked
 * header. Any such scroll inside the intro is put straight back.
 */
function useNoInnerScroll() {
  useEffect(() => {
    const pin = (e: Event) => {
      const el = e.target
      if (!(el instanceof HTMLElement) || !el.closest('.intro-sequence')) return
      if (el.scrollTop || el.scrollLeft) { el.scrollTop = 0; el.scrollLeft = 0 }
    }
    document.addEventListener('scroll', pin, true)
    return () => document.removeEventListener('scroll', pin, true)
  }, [])
}

export function IntroSequence({ onEnter, onBack, onWork, inCase = false, onCaseBack }: IntroSequenceProps) {
  const reduceMotion = usePrefersReducedMotion()
  const [phase, setPhase] = useState<Phase>(reduceMotion ? 'intro1' : 'initial')
  const [scale, setScale] = useState(1)
  const frameRef = useRef<HTMLDivElement>(null)
  const mobileRef = useRef<HTMLDivElement>(null)
  const isMobile = useMediaQuery(MOBILE_QUERY)
  useGlassPointer(frameRef, !reduceMotion && !isMobile)
  useGlassFocus(mobileRef, isMobile)
  useMobileGrid(mobileRef, isMobile, reduceMotion)
  useNoInnerScroll()
  const [glow, setGlow] = useGlowVariant()
  /* Phones: which panel shows, and whether it has switched yet (so the
     first panel doesn't slide in on load) */
  const [mobilePanel, setMobilePanel] = useState<1 | 2>(1)
  /* Phones: after Work, the frame closes to the bar and docks at the top as
     the header, as on desktop. frameTopBefore carries the frame's position
     from before the switch, so it can glide up rather than jump. */
  const [mobileDocked, setMobileDocked] = useState(false)
  /* Phones: the opening, as on desktop. The frame starts as the logo cell
     alone; after a beat (or a tap) it opens sideways to show nkle.design,
     then down to the whole of panel 1. */
  const [mOpen, setMOpen] = useState<'logo' | 'x' | 'open'>(reduceMotion ? 'open' : 'logo')
  useEffect(() => {
    if (!isMobile || mOpen === 'open') return
    const t = window.setTimeout(() => setMOpen(mOpen === 'logo' ? 'x' : 'open'), mOpen === 'logo' ? M_LOGO_HOLD_MS : EXPAND_X_HOLD_MS)
    return () => window.clearTimeout(t)
  }, [isMobile, mOpen])
  const frameTopBefore = useRef<number | null>(null)
  /* Phones, docked: Work / About / Contact fold into a menu behind the
     hamburger, which opens inside the header's frame */
  const [menuOpen, setMenuOpen] = useState(false)
  useEffect(() => {
    if (!mobileDocked) setMenuOpen(false)
  }, [mobileDocked])
  useEffect(() => {
    if (!menuOpen) return
    const frame = mobileRef.current?.querySelector('.view-container')
    const onDown = (e: PointerEvent) => { if (frame && !frame.contains(e.target as Node)) setMenuOpen(false) }
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setMenuOpen(false) }
    const onScroll = () => setMenuOpen(false)
    document.addEventListener('pointerdown', onDown)
    document.addEventListener('keydown', onKey)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      document.removeEventListener('pointerdown', onDown)
      document.removeEventListener('keydown', onKey)
      window.removeEventListener('scroll', onScroll)
    }
  }, [menuOpen])
  useLayoutEffect(() => {
    const frame = mobileRef.current?.querySelector<HTMLElement>('.view-container')
    const before = frameTopBefore.current
    frameTopBefore.current = null
    if (!frame || before == null || reduceMotion) return
    const delta = before - frame.getBoundingClientRect().top
    if (Math.abs(delta) > 1) {
      frame.animate([{ translate: `0 ${delta}px` }, { translate: '0 0' }], { duration: 600, easing: 'cubic-bezier(0.4, 0, 0.2, 1)' })
    }
  }, [mobileDocked, reduceMotion])
  /* While docked, the page below reads where the header ends (and, for the
     showcase and work history, its width and margins) */
  useEffect(() => {
    if (!isMobile) return
    const root = document.documentElement
    const vars = ['--dock-bottom', '--site-w', '--site-edge']
    if (!mobileDocked) {
      delete root.dataset.docked
      vars.forEach((v) => root.style.removeProperty(v))
      return
    }
    const frame = mobileRef.current?.querySelector<HTMLElement>('.view-container')
    const set = () => {
      const r = frame?.getBoundingClientRect()
      const w = r ? Math.round(r.width) : root.clientWidth - 16
      root.style.setProperty('--dock-bottom', `${Math.round(8 + 56 + 4)}px`)
      root.style.setProperty('--site-w', `${w}px`)
      root.style.setProperty('--site-edge', `${Math.max(0, Math.round((root.clientWidth - w) / 2))}px`)
    }
    root.dataset.docked = ''
    set()
    window.addEventListener('resize', set)
    return () => window.removeEventListener('resize', set)
  }, [mobileDocked, isMobile])
  /* Phones: panel 2 waits off-screen already printed, so the slide carries
     whole cells rather than cells mid-way through printing in */
  useEffect(() => {
    if (!isMobile) return
    mobileRef.current
      ?.querySelectorAll<HTMLElement>('.intro2-section > .grid-cell')
      .forEach((c) => { c.style.setProperty('--in-delay', '0ms'); c.classList.add('is-in') })
  }, [isMobile])
  /* The panel out of view takes no taps or focus */
  useEffect(() => {
    const el = mobileRef.current
    if (!el) return
    el.querySelector<HTMLElement>('.intro1-section')?.toggleAttribute('inert', mobileDocked || mobilePanel !== 1)
    el.querySelector<HTMLElement>('.intro2-section')?.toggleAttribute('inert', mobileDocked || mobilePanel !== 2)
  }, [mobilePanel, mobileDocked, isMobile])


  /* Scale the fixed grid to fit the viewport. Runs on resize only, never on
     scroll, so it costs nothing during the animation. */
  useLayoutEffect(() => {
    let frame = 0
    const measure = () => {
      const pad = 32
      const next = Math.min(
        1,
        (window.innerWidth - pad) / STAGE_WIDTH,
        (window.innerHeight - pad) / STAGE_HEIGHT,
      )
      setScale(next)
    }
    const onResize = () => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(measure)
    }
    measure()
    window.addEventListener('resize', onResize)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('resize', onResize)
    }
  }, [])

  /* Phase machine: expandX -> expandY -> intro1 runs on its own once started. */
  useEffect(() => {
    if (phase !== 'expandX' && phase !== 'expandY') return
    const hold = phase === 'expandX' ? EXPAND_X_HOLD_MS : EXPAND_Y_HOLD_MS
    const next: Phase = phase === 'expandX' ? 'expandY' : 'intro1'
    const timer = window.setTimeout(() => setPhase(next), hold)
    return () => window.clearTimeout(timer)
  }, [phase])

  /* Docked: panel 2 has slid up and away, and its bottom bar stays at the
     top of the screen as the site's header. The rest of the page reads
     --dock-bottom (where the header ends) to keep clear of it. */
  const docked = phase === 'navigating'
  useEffect(() => {
    const root = document.documentElement
    if (!docked) {
      delete root.dataset.docked
      for (const v of ['--dock-bottom', '--site-w', '--site-edge']) root.style.removeProperty(v)
      return
    }
    root.dataset.docked = ''
    root.style.setProperty('--dock-bottom', `${Math.round(DOCK_TOP + (NAV_HEIGHT + 2) * scale)}px`)
    /* The header's width, and its margin each side: the showcase and the
       work history line up with these so all three share the same edges */
    const siteW = Math.round(STAGE_WIDTH * scale)
    const setEdges = () => {
      root.style.setProperty('--site-w', `${siteW}px`)
      root.style.setProperty('--site-edge', `${Math.max(0, Math.round((root.clientWidth - siteW) / 2))}px`)
    }
    setEdges()
    window.addEventListener('resize', setEdges)
    return () => window.removeEventListener('resize', setEdges)
  }, [docked, scale])
  useEffect(() => () => {
    delete document.documentElement.dataset.docked
    for (const v of ['--dock-bottom', '--site-w', '--site-edge']) document.documentElement.style.removeProperty(v)
  }, [])

  const enter = () => {
    window.scrollTo(0, 0)
    setPhase('navigating')
    onEnter?.()
  }
  const back = () => {
    window.scrollTo(0, 0)
    setPhase('intro2')
    onBack?.()
  }
  /* The domain cell ("gemini.moon" on hover) asks for the studio's work:
     go on to the work page as Work does, then open its tab, the first */
  const studioRef = useRef<() => void>(() => {})
  useEffect(() => {
    const h = () => studioRef.current()
    window.addEventListener('intro:studio', h)
    return () => window.removeEventListener('intro:studio', h)
  }, [])
  const openStudioTab = () => {
    let tries = 0
    const wait = () => {
      if (document.querySelector('.work-history') || tries > 30) {
        window.setTimeout(() => window.dispatchEvent(new CustomEvent('work:open-tab', { detail: 0 })), 650)
        return
      }
      tries++
      window.setTimeout(wait, 100)
    }
    wait()
  }
  studioRef.current = () => { enter(); openStudioTab() }
  /* Work in the docked header: down to the work history */
  /* (lands with the frame at its pin, the first tab at its start) */
  /* Work in the docked header: up to the headline (from a case study, the
     page handles it: back to the work page, at the headline) */
  const toWork = () => {
    if (onWork?.()) return
    window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' })
  }

  const start = useCallback(() => {
    setPhase((current) => (current === 'initial' ? 'expandX' : current))
  }, [])

  const frame = FRAME[phase]
  const duration = reduceMotion ? 0 : 0.6

  /* Phones: one panel at a time, like the desktop frame. Each panel is a
     4-column grid of square rows that scrolls; ↓ (end of panel 1) and ↑
     (start of panel 2) switch between them. Work sits in a bar at the
     bottom. See mobile.css. */
  if (isMobile) {
    /* The track slides by a panel, as on desktop (mobile.css). The panel
       coming in is shown already printed, and the one going out stops
       taking taps. */
    const showPanel = (n: 1 | 2) => {
      if (n === mobilePanel) return
      window.scrollTo(0, 0)
      mobileRef.current
        ?.querySelectorAll<HTMLElement>(`.intro${n}-section > .grid-cell`)
        .forEach((c) => { c.style.setProperty('--in-delay', '0ms'); c.classList.add('is-in') })
      setMobilePanel(n)
    }
    const frameTop = () => mobileRef.current?.querySelector('.view-container')?.getBoundingClientRect().top ?? null
    const dock = () => {
      frameTopBefore.current = frameTop()
      window.scrollTo(0, 0)
      setMobileDocked(true)
      onEnter?.()
    }
    studioRef.current = () => { dock(); openStudioTab() }
    const undock = () => {
      frameTopBefore.current = frameTop()
      window.scrollTo(0, 0)
      setMobileDocked(false)
      onBack?.()
    }
    /* Work in the header: up to the headline */
    const toWorkHistory = () => {
      if (onWork?.()) return
      window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' })
    }
    return (
      <div ref={mobileRef} className={`intro-sequence glass is-mobile${mobileDocked ? ' is-docked' : ''}${menuOpen ? ' is-menu-open' : ''}`} data-glow={glow} data-mopen={mOpen}>
        <div className="view-container" onClick={mOpen === 'logo' ? () => setMOpen('x') : undefined}>
          <GlassWall />
          <div className="intro-track" data-panel={mobileDocked ? 'docked' : mobilePanel}>
            <Intro1 onNext={() => showPanel(2)} />
            <Intro2 onPrev={() => showPanel(1)} active={mobilePanel === 2 && !mobileDocked} />
            {/* The bar is the frame's last row, under panel 2, as on desktop:
                the frame grows to show it when panel 2 slides in, and after
                Work it closes to just the bar, docked at the top */}
            <nav className={`intro-nav${mobilePanel === 2 || mobileDocked ? ' is-shown' : ''}`} aria-label="Primary" inert={(mobilePanel !== 2 && !mobileDocked) || undefined}>
              {mobileDocked && <UpButton inCase={inCase} onUp={inCase ? () => onCaseBack?.() : undock} />}
              <HeaderStart docked={mobileDocked} />
              {mobileDocked && <span className="intro-nav-spacer" />}
              {mobileDocked ? (
                <button
                  type="button"
                  className="intro-nav-burger"
                  aria-label={menuOpen ? 'Close menu' : 'Open menu'}
                  aria-expanded={menuOpen}
                  aria-controls="m-menu"
                  onClick={() => setMenuOpen((o) => !o)}
                >
                  <span /><span /><span />
                </button>
              ) : (
                <NavLinks onWork={dock} workActive={mobileDocked} />
              )}
            </nav>
            {/* The header's menu: under the bar, inside the frame, which
                grows to show it */}
            {mobileDocked && (
              <div id="m-menu" className="intro-menu" inert={!menuOpen || undefined}>
                <button type="button" onClick={() => { setMenuOpen(false); toWorkHistory() }} aria-current={mobileDocked ? 'page' : undefined}>Work</button>
                <button type="button" onClick={() => { setMenuOpen(false); openPanel('about') }}>About</button>
                <button type="button" onClick={() => { setMenuOpen(false); openPanel('contact') }}>Contact</button>
              </div>
            )}
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className={`intro-sequence glass${docked ? ' is-docked' : ''}`} data-glow={glow}>
      <GlowLab glow={glow} onChange={setGlow} />
      <div
        className="intro-stage"
        style={{ '--intro-scale': scale, '--dock-top': `${DOCK_TOP}px` } as React.CSSProperties}
      >
        <motion.div
          ref={frameRef}
          className="view-container"
          data-phase={phase}
          animate={{ width: frame.width, height: frame.height }}
          initial={{ width: FRAME.initial.width, height: FRAME.initial.height }}
          transition={{ duration, ease: [0.4, 0, 0.2, 1] }}
        >
          <GlassWall />
          <motion.div
            className="intro-track"
            style={{ height: PANEL_HEIGHT * 2 + NAV_HEIGHT }}
            animate={{ y: TRACK_Y[phase] }}
            transition={{ duration, ease: [0.4, 0, 0.2, 1] }}
          >
            <Intro1 onNext={() => setPhase('intro2')} onLogoHover={start} />
            <Intro2 onPrev={() => setPhase('intro1')} active={phase === 'intro2' && !docked} />
            <nav className="intro-nav" aria-label="Primary">
              <div className="intro-nav-left">
                {docked && <UpButton inCase={inCase} onUp={inCase ? () => onCaseBack?.() : back} />}
                <HeaderStart docked={docked} />
              </div>
              <div className="intro-nav-end">
                <NavLinks onWork={docked ? toWork : enter} workActive={docked} />
              </div>
            </nav>
          </motion.div>
        </motion.div>
      </div>
    </div>
  )
}

export default IntroSequence
