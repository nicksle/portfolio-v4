import { scrollSlow } from '@/lib/scrollSlow'
import { useEffect, useId, useRef, useState } from 'react'
import type { CSSProperties } from 'react'
import { LayeredLogo } from '../intro/LayeredLogo'
import { useGlassPointer } from '../intro/glass/useGlassPointer'
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion'
import { TOP_ROW, BOTTOM_ROW } from '@/data/showcase'
import type { ShowcaseItem } from '@/data/showcase'
import './Showcase.css'

/**
 * The screen after the intro, in two layouts (switch with ?hero=):
 *
 *   column  headline in the left column, one carousel scrolling upward in
 *           the right column (default)
 *   rows    two rows scrolling in opposite directions, the headline in the
 *           bottom-left corner in front of the bottom row
 *
 * Tiles use the intro's glass (Prism) on hover, and a carousel pauses
 * while you're on it so the glass can track the pointer.
 */

type Layout = 'column' | 'rows'

function useLayout() {
  const [layout, setLayout] = useState<Layout>(() => {
    const v = new URLSearchParams(window.location.search).get('hero')
    return v === 'rows' ? 'rows' : 'column'
  })
  useEffect(() => {
    const url = new URL(window.location.href)
    url.searchParams.set('hero', layout)
    // Some hosts (sandboxed frames) refuse URL changes; the switch still works without it
    try { window.history.replaceState(null, '', url) } catch { /* ignore */ }
  }, [layout])
  return [layout, setLayout] as const
}

/** Both rows' items, alternating, for the single column */
const ALL_ITEMS: ShowcaseItem[] = Array.from(
  { length: Math.max(TOP_ROW.length, BOTTOM_ROW.length) },
  (_, i) => [TOP_ROW[i], BOTTOM_ROW[i]],
).flat().filter(Boolean)

function Tile({ item }: { item: ShowcaseItem }) {
  const style = { '--glow': item.color } as CSSProperties
  return (
    <figure className={`grid-cell sc-tile sc-${item.shape}${item.src ? ' sc-has-media' : ''}`} style={style}>
      {item.src ? (
        item.kind === 'video' ? (
          <video src={item.src} poster={item.poster} autoPlay muted loop playsInline preload="metadata" aria-label={item.alt ?? item.title} />
        ) : (
          <img src={item.src} alt={item.alt ?? item.title} loading="lazy" decoding="async" />
        )
      ) : (
        <div className="sc-placeholder" aria-hidden="true" />
      )}
      {/* Image tiles show the image alone (its title is the alt text); a
          placeholder still names the project until it has an image */}
      {!item.src && (
        <figcaption>
          <span className="sc-title">{item.title}</span>
          <span className="sc-tag">{item.tag}</span>
        </figcaption>
      )}
    </figure>
  )
}

function Row({ items, direction, seconds }: { items: ShowcaseItem[]; direction: 'left' | 'right'; seconds: number }) {
  return (
    <div className={`sc-row sc-${direction}`} style={{ '--sc-duration': `${seconds}s` } as CSSProperties}>
      <div className="sc-track">
        {/* Two copies, so the loop never shows a seam. The second is hidden from screen readers. */}
        <div className="sc-set">
          {items.map((item) => <Tile key={item.id} item={item} />)}
        </div>
        <div className="sc-set" aria-hidden="true">
          {items.map((item) => <Tile key={`${item.id}-2`} item={item} />)}
        </div>
      </div>
    </div>
  )
}

/** How far the column's ends swing out on the arc, in px (desktop) */
const ARC_MAX = 72

/**
 * The column's tiles ride a large circle instead of a straight line: the
 * circle's centre sits well off to the right (its radius 1.6× the column's
 * height), so the tile at the middle sits furthest left, toward the
 * headline, and tiles curve away to the right as they near the top and
 * bottom, each tilted along the curve. Desktop only; off with reduced
 * motion. Each frame sets --arc-x and --arc-r on every tile from where it
 * is now.
 */
function useArc(colRef: React.RefObject<HTMLDivElement | null>, on = true) {
  useEffect(() => {
    const col = colRef.current
    if (!col || !on) return
    const wide = window.matchMedia('(min-width: 761px)')
    const still = window.matchMedia('(prefers-reduced-motion: reduce)')
    const tiles = Array.from(col.querySelectorAll<HTMLElement>('.sc-tile'))
    let raf = 0
    const clear = () => tiles.forEach((t) => { t.style.removeProperty('--arc-x'); t.style.removeProperty('--arc-r') })
    const frame = () => {
      raf = requestAnimationFrame(frame)
      if (!wide.matches || still.matches) { clear(); return }
      const c = col.getBoundingClientRect()
      if (c.bottom < 0 || c.top > window.innerHeight) return
      const mid = c.top + c.height / 2
      const R = c.height * 1.6
      for (const t of tiles) {
        const r = t.getBoundingClientRect()
        const dy = Math.max(-R * 0.95, Math.min(R * 0.95, r.top + r.height / 2 - mid))
        const x = Math.min(ARC_MAX, R - Math.sqrt(R * R - dy * dy))
        const a = -Math.asin(dy / R) * (180 / Math.PI) * 0.45
        t.style.setProperty('--arc-x', `${x.toFixed(1)}px`)
        t.style.setProperty('--arc-r', `${a.toFixed(2)}deg`)
      }
    }
    raf = requestAnimationFrame(frame)
    return () => { cancelAnimationFrame(raf); clear() }
  }, [colRef, on])
}

/** Gap between neighbouring tiles on the wheel, along the rim, in px */
const WHEEL_GAP = 88
/** The same on phones, where the wheel turns sideways */
const WHEEL_GAP_PHONE = 32

/**
 * The wheel: every tile has its own fixed spot on one big circle, spaced
 * evenly by its height plus WHEEL_GAP along the rim, and the circle turns.
 * Its centre sits off to the right, so the tile at the front (the middle
 * of the screen) is the one nearest the headline. As the wheel turns, a
 * tile rises along the rim: it moves fastest across the middle and slows
 * as it nears the top, swinging right and tilting with the rim, then
 * goes round the back (out of sight) and comes up again from the bottom.
 * The circle's size comes from the tiles: their spots go all the way
 * round it once (both sets of tiles, so the curve stays gentle).
 * Desktop only; holds while hovered; still with reduced motion.
 */
function useWheel(colRef: React.RefObject<HTMLDivElement | null>, seconds: number, on: boolean) {
  useEffect(() => {
    const col = colRef.current
    if (!col || !on) return
    const wide = window.matchMedia('(min-width: 761px)')
    const still = window.matchMedia('(prefers-reduced-motion: reduce)')
    const tiles = Array.from(col.querySelectorAll<HTMLElement>('.sc-tile'))
    let spots: number[] = []          // each tile's angle on the wheel, radians
    let R = 1
    let omega = 0                     // radians per ms
    let across = false                // phones: the wheel turns sideways, the tiles on its top
    const measure = () => {
      across = !wide.matches
      // along the rim: a tile's height on the upright wheel, its width on the phone's
      const lengths = tiles.map((t) => (across ? t.offsetWidth : t.offsetHeight) + (across ? WHEEL_GAP_PHONE : WHEEL_GAP))
      const total = lengths.reduce((a, b) => a + b, 0)
      R = total / (2 * Math.PI)
      let acc = 0
      spots = lengths.map((len) => { const a = (acc + len / 2) / R; acc += len; return a })
      // the same speed at the front as the straight scroll had: half the tiles' length every `seconds`
      omega = (total / 2) / R / (seconds * 1000)
    }
    let phase = 0
    let last = performance.now()
    let hovered = false
    const onEnter = (e: PointerEvent) => { if (e.pointerType === 'mouse') hovered = true }
    const onLeave = () => { hovered = false }
    col.addEventListener('pointerenter', onEnter)
    col.addEventListener('pointerleave', onLeave)
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(col)
    const onMode = () => measure()
    wide.addEventListener('change', onMode)
    let raf = 0
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame)
      const dt = Math.min(64, now - last)
      last = now
      if (!hovered && !still.matches) phase += omega * dt
      const TWO_PI = Math.PI * 2
      tiles.forEach((t, i) => {
        // the angle from the front, in (-π, π]: above/left negative, below/right positive
        let a = ((spots[i] - phase) % TWO_PI + TWO_PI) % TWO_PI
        if (a > Math.PI) a -= TWO_PI
        const shown = Math.abs(a) < Math.PI / 2.4
        t.style.setProperty('--w-vis', shown ? 'visible' : 'hidden')
        if (!shown) return
        const along = R * Math.sin(a)                       // along the strip
        const off = Math.min(ARC_MAX * 3, R * (1 - Math.cos(a)))   // away from the front
        const deg = a * 180 / Math.PI
        if (across) {
          // phones: the centre is below, the tiles ride its top, moving left;
          // ends dip and lean with the rim
          t.style.setProperty('--w-x', `${(-along).toFixed(1)}px`)
          t.style.setProperty('--w-y', `${off.toFixed(1)}px`)
          t.style.setProperty('--w-r', `${(-deg).toFixed(2)}deg`)
        } else {
          // desktop: the centre is to the right, the tiles ride its left side, moving up
          t.style.setProperty('--w-x', `${off.toFixed(1)}px`)
          t.style.setProperty('--w-y', `${along.toFixed(1)}px`)
          t.style.setProperty('--w-r', `${(-deg).toFixed(2)}deg`)
        }
      })
    }
    raf = requestAnimationFrame(frame)
    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
      wide.removeEventListener('change', onMode)
      col.removeEventListener('pointerenter', onEnter)
      col.removeEventListener('pointerleave', onLeave)
      tiles.forEach((t) => ['--w-x', '--w-y', '--w-r', '--w-vis'].forEach((v) => t.style.removeProperty(v)))
    }
  }, [colRef, seconds, on])
}

/**
 * Glass at the carousel's ends, in place of a fade: near each end the
 * tiles bend as if seen through the thick edge of a pane of glass. What's
 * there is drawn from further in and squeezed toward the edge, bowed a
 * little sideways, and softened, so a tile slides into the glass and is
 * gone rather than fading out. Ends are top and bottom on the desktop
 * column, left and right on the phone strip.
 *
 * It is an SVG filter on the track: a displacement map, made here to the
 * track's size (red and green move each pixel, blue says how much to
 * soften it), redrawn when the size changes.
 */
function useEdgeGlass(trackRef: React.RefObject<HTMLDivElement | null>, svgRef: React.RefObject<SVGSVGElement | null>) {
  useEffect(() => {
    const track = trackRef.current, svg = svgRef.current
    if (!track || !svg) return
    const draw = () => {
      const w = Math.max(1, Math.round(track.offsetWidth)), h = Math.max(1, Math.round(track.offsetHeight))
      const across = w > h * 1.6                 // the phone strip runs sideways
      const len = across ? w : h, side = across ? h : w
      const band = Math.min(len * 0.2, 170)      // how deep the glass reaches in
      const scale = band * 1.2                   // twice the most a pixel moves
      // drawn at twice the size, so the bend is smooth on sharp screens, and
      // with a margin all round: tilted tiles reach past the track's box
      const P = 96
      const k = 2, W2 = (w + 2 * P) * k, H2 = (h + 2 * P) * k
      const c = document.createElement('canvas')
      c.width = W2
      c.height = H2
      const g = c.getContext('2d')!
      const img = g.createImageData(W2, H2)
      const d = img.data
      for (let y = 0; y < H2; y++) {
        for (let x = 0; x < W2; x++) {
          const a = ((across ? x : y) + 0.5) / k - P   // along the carousel
          const b = ((across ? y : x) + 0.5) / k - P   // across it
          const fromStart = a, fromEnd = len - a
          const near = Math.max(0, Math.min(fromStart, fromEnd))
          const inward = fromStart < fromEnd ? 1 : -1
          const e = near < band ? Math.pow(1 - near / band, 2) : 0
          // along: sample from further in, so the edge holds a squeezed view
          const oa = inward * band * 0.45 * e
          // across: sample nearer the middle, a gentle bow
          const ob = -(b - side / 2) * 0.1 * e
          const ox = across ? oa : ob, oy = across ? ob : oa
          const i = (y * W2 + x) * 4
          d[i] = Math.round(128 + (ox / scale) * 255)
          d[i + 1] = Math.round(128 + (oy / scale) * 255)
          d[i + 2] = Math.round(Math.min(1, e * 2.2) * 255)
          d[i + 3] = 255
        }
      }
      g.putImageData(img, 0, 0)
      const f = svg.querySelector('filter')!
      for (const el of [f, ...svg.querySelectorAll('feImage')]) {
        el.setAttribute('x', String(-P))
        el.setAttribute('y', String(-P))
        el.setAttribute('width', String(w + 2 * P))
        el.setAttribute('height', String(h + 2 * P))
      }
      svg.querySelector('feImage')!.setAttribute('href', c.toDataURL())
      svg.querySelector('feDisplacementMap')!.setAttribute('scale', String(scale))
    }
    draw()
    const ro = new ResizeObserver(draw)
    ro.observe(track)
    return () => ro.disconnect()
  }, [trackRef, svgRef])
}

/** The column's motion: the wheel, or ?carousel=arc for the earlier one (a straight scroll bent onto a curve) */
const CAROUSEL: 'wheel' | 'arc' =
  new URLSearchParams(window.location.search).get('carousel') === 'arc' ? 'arc' : 'wheel'

function Column({ items, seconds }: { items: ShowcaseItem[]; seconds: number }) {
  const colRef = useRef<HTMLDivElement>(null)
  const wheel = CAROUSEL === 'wheel'
  useArc(colRef, !wheel)
  useWheel(colRef, seconds, wheel)
  const trackRef = useRef<HTMLDivElement>(null)
  const glassRef = useRef<SVGSVGElement>(null)
  const glassId = `sc-edge-${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`
  useEdgeGlass(trackRef, glassRef)
  return (
    <div ref={colRef} className="sc-col sc-col--glass" data-wheel={wheel || undefined} style={{ '--sc-duration': `${seconds}s`, '--arc-max': `${ARC_MAX}px` } as CSSProperties}>
      <svg ref={glassRef} className="sc-edge-glass" aria-hidden="true" width="0" height="0">
        <filter id={glassId} filterUnits="userSpaceOnUse" primitiveUnits="userSpaceOnUse" colorInterpolationFilters="sRGB">
          <feImage result="map" preserveAspectRatio="none" />
          <feDisplacementMap in="SourceGraphic" in2="map" xChannelSelector="R" yChannelSelector="G" result="bent" />
          <feGaussianBlur in="bent" stdDeviation="2" result="soft" />
          <feColorMatrix in="map" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 1 0 0" result="where" />
          <feComposite in="soft" in2="where" operator="in" result="softEdge" />
          <feComposite in="bent" in2="where" operator="out" result="sharpMiddle" />
          <feMerge>
            <feMergeNode in="sharpMiddle" />
            <feMergeNode in="softEdge" />
          </feMerge>
        </filter>
      </svg>
      <div ref={trackRef} className="sc-track" style={{ filter: `url(#${glassId})` }}>
        <div className="sc-set">
          {items.map((item) => <Tile key={item.id} item={item} />)}
        </div>
        <div className="sc-set" aria-hidden="true">
          {items.map((item) => <Tile key={`${item.id}-2`} item={item} />)}
        </div>
      </div>
    </div>
  )
}

export interface ShowcaseProps {
  onBack?: () => void
}

export function Showcase({ onBack }: ShowcaseProps) {
  const rootRef = useRef<HTMLElement>(null)
  const reduceMotion = usePrefersReducedMotion()
  useGlassPointer(rootRef, !reduceMotion)
  /* Column is the layout; ?hero=rows still opens the two-row version */
  const [layout] = useLayout()
  /* The scroll cue under the headline: down to the work history */
  const toWork = () =>
    (() => {
      const wh = document.querySelector<HTMLElement>('.work-history')
      const frame = wh?.querySelector<HTMLElement>('.wh-frame')
      if (!wh || !frame) return
      const pin = parseFloat(getComputedStyle(frame).top) || 16
      const top = wh.getBoundingClientRect().top + window.scrollY + 16 - pin
      scrollSlow(top, 1400, reduceMotion)   // a slow glide: the hand-off plays out as it goes
    })()

  return (
    <section ref={rootRef} className="showcase glass" data-glow="prism" data-layout={layout} data-handoff-head aria-labelledby="sc-headline">
      <button type="button" className="sc-home" onClick={onBack} aria-label="Back to the intro">
        <LayeredLogo size="small" />
      </button>

      {layout === 'rows' ? (
        <div className="sc-rows">
          <Row items={TOP_ROW} direction="left" seconds={60} />
          <Row items={BOTTOM_ROW} direction="right" seconds={72} />
        </div>
      ) : (
        <Column items={ALL_ITEMS} seconds={80} />
      )}

      <div className="sc-headline">
        <h1 id="sc-headline">Product designer with 5+ years taking startup products from 0&nbsp;to&nbsp;1.</h1>
        <p>
          Mobile apps, marketplaces and fintech, from research and flows through design systems to working
          prototypes in React and Swift. Previously at TANDA, Liftoff, Jetfuel and Cash App.
        </p>
        <button type="button" className="sc-cue" onClick={toWork}>
          <span className="sc-cue-label">View work experience</span>
          <span className="sc-cue-arrow" aria-hidden="true">&darr;</span>
        </button>
      </div>

    </section>
  )
}

export default Showcase
