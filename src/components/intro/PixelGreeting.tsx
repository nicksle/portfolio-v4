import { useEffect, useRef } from 'react'

/* Timing (ms) */
const MORPH = 1150        // one particle morph, from one greeting to the next
const HOLD = 1500         // how long each greeting stays while the cell is active

type Pt = { x: number; y: number }

/**
 * "Hello world!" that morphs, particle by particle, into the same greeting
 * in other languages, one after another, while the cell is hovered or lit
 * (the mobile auto-light). On leaving, it morphs back.
 *
 * The morph: each greeting is sampled into a field of dots that covers its
 * letters. The text fades into its dots, the dots fly to their places in the
 * next greeting (left to right, in a wave, each on its own slight arc), and
 * the dots fade back into crisp text. It draws on a canvas laid over the
 * cell; the real text stays underneath (hidden from sight, not from screen
 * readers), and its computed font and colour are what the canvas draws
 * with, so the look and theme stay in step with the CSS.
 */
export function PixelGreeting({ base, greetings, className = '' }: {
  base: string
  greetings: readonly string[]
  className?: string
}) {
  const cellRef = useRef<HTMLDivElement>(null)
  const textRef = useRef<HTMLSpanElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const cell = cellRef.current, text = textRef.current, canvas = canvasRef.current
    if (!cell || !text || !canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    // ---- drawing ----------------------------------------------------------
    let W = 0, H = 0, dpr = 1
    const cache = new Map<string, HTMLCanvasElement>()
    const dotsCache = new Map<string, Pt[]>()

    const fit = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      const r = cell.getBoundingClientRect()
      W = Math.max(1, Math.round(r.width * dpr))
      H = Math.max(1, Math.round(r.height * dpr))
      canvas.width = W
      canvas.height = H
      cache.clear()
      dotsCache.clear()
    }

    const fontPx = () => parseFloat(getComputedStyle(text).fontSize) * dpr
    /** the dot spacing: finer for small text, never under 2 device px */
    const gap = () => Math.max(2, Math.round(fontPx() / 24))

    /** One greeting, crisp, at full size: drawn once and reused */
    const sharp = (s: string) => {
      const cs = getComputedStyle(text)
      const key = `${s}|${cs.color}|${cs.fontSize}|${W}x${H}`
      let c = cache.get(key)
      if (c) return c
      c = document.createElement('canvas')
      c.width = W
      c.height = H
      const g = c.getContext('2d')!
      let size = parseFloat(cs.fontSize) * dpr
      const font = (px: number) => `${cs.fontStyle} ${cs.fontWeight} ${px}px ${cs.fontFamily}`
      g.font = font(size)
      // a long greeting shrinks to fit the cell, with a margin
      const room = W * 0.88
      const w = g.measureText(s).width
      if (w > room) { size *= room / w; g.font = font(size) }
      g.fillStyle = cs.color
      g.textAlign = 'center'
      g.textBaseline = 'middle'
      g.fillText(s, W / 2, H / 2 + size * 0.04)
      cache.set(key, c)
      return c
    }

    /** A greeting's letters as dots on a grid, left to right */
    const dots = (s: string) => {
      const key = `${s}|${W}x${H}|${gap()}`
      let d = dotsCache.get(key)
      if (d) return d
      const g = gap()
      const img = sharp(s).getContext('2d')!.getImageData(0, 0, W, H).data
      d = []
      for (let x = Math.floor(g / 2); x < W; x += g) {
        for (let y = Math.floor(g / 2); y < H; y += g) {
          if (img[(y * W + x) * 4 + 3] > 110) d.push({ x, y })
        }
      }
      dotsCache.set(key, d)
      return d
    }

    /* a fixed random number per particle, so its path holds from frame to frame */
    const rand = (i: number, salt: number) => {
      let h = (i * 374761393 + salt * 668265263) | 0
      h = Math.imul(h ^ (h >>> 13), 1274126177)
      return ((h ^ (h >>> 16)) >>> 0) / 4294967295
    }
    const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)

    /* The particles of one morph: each has a start, an end and a bend.
       The bigger field sets the count; the smaller one doubles up. */
    type Particle = { sx: number; sy: number; ex: number; ey: number; bx: number; by: number; delay: number }
    let plan: { from: string; to: string; ps: Particle[] } | null = null
    const planFor = (from: string, to: string) => {
      if (plan && plan.from === from && plan.to === to) return plan.ps
      const a = dots(from), z = dots(to)
      const n = Math.max(a.length, z.length, 1)
      const pick = (list: Pt[], i: number) => list.length ? list[Math.floor((i * list.length) / n)] : { x: W / 2, y: H / 2 }
      const swing = fontPx() * 0.45
      const ps: Particle[] = []
      for (let i = 0; i < n; i++) {
        const s0 = pick(a, i), e0 = pick(z, i)
        const ang = rand(i, 1) * Math.PI * 2
        const amp = swing * (0.3 + rand(i, 2) * 0.7)
        ps.push({
          sx: s0.x, sy: s0.y, ex: e0.x, ey: e0.y,
          bx: (s0.x + e0.x) / 2 + Math.cos(ang) * amp,
          by: (s0.y + e0.y) / 2 + Math.sin(ang) * amp,
          // a wave from left to right, with a little scatter
          delay: (s0.x / W) * 0.28 + rand(i, 3) * 0.08,
        })
      }
      plan = { from, to, ps }
      return ps
    }

    const draw = (from: string, to: string, t: number) => {
      ctx.clearRect(0, 0, W, H)
      if (t <= 0) { ctx.drawImage(sharp(from), 0, 0); return }
      if (t >= 1) { ctx.drawImage(sharp(to), 0, 0); return }
      const ps = planFor(from, to)
      // the crisp text fades into its dots at the start, and out of them at the end
      const IN = 0.1, OUT = 0.9
      if (t < IN) { ctx.globalAlpha = 1 - t / IN; ctx.drawImage(sharp(from), 0, 0) }
      if (t > OUT) { ctx.globalAlpha = (t - OUT) / (1 - OUT); ctx.drawImage(sharp(to), 0, 0) }
      ctx.globalAlpha = t < IN ? t / IN : t > OUT ? 1 - (t - OUT) / (1 - OUT) : 1
      ctx.fillStyle = getComputedStyle(text).color
      const g = gap()
      const span = 1 - 0.36                // each particle's own share of the time
      for (const p of ps) {
        const k = ease(Math.min(1, Math.max(0, (t - p.delay) / span)))
        const u = 1 - k
        // a quadratic curve from start to end, bent through its swing point
        const x = u * u * p.sx + 2 * u * k * p.bx + k * k * p.ex
        const y = u * u * p.sy + 2 * u * k * p.by + k * k * p.ey
        // dots shrink a little in flight, so the letters read as particles
        const r = g * (0.95 - 0.35 * Math.sin(Math.PI * k))
        ctx.fillRect(x - r / 2, y - r / 2, r, r)
      }
      ctx.globalAlpha = 1
    }

    // ---- sequencing -------------------------------------------------------
    let shown = base          // the greeting on screen when nothing is moving
    let next = 0              // which greeting comes next
    let active = false
    let raf = 0, hold = 0
    let moving = false

    const settle = () => { ctx.clearRect(0, 0, W, H); ctx.drawImage(sharp(shown), 0, 0) }

    const dissolveTo = (to: string, then?: () => void) => {
      cancelAnimationFrame(raf)
      if (reduce) { shown = to; settle(); then?.(); return }
      const from = shown
      const start = performance.now()
      moving = true
      const step = (now: number) => {
        const t = Math.min(1, (now - start) / MORPH)
        draw(from, to, t)
        if (t < 1) raf = requestAnimationFrame(step)
        else { shown = to; moving = false; then?.() }
      }
      raf = requestAnimationFrame(step)
    }

    const cycle = () => {
      if (!active) return
      const to = greetings[next % greetings.length]
      next++
      dissolveTo(to, () => { if (active) hold = window.setTimeout(cycle, HOLD) })
    }

    const setActive = (on: boolean) => {
      if (on === active) return
      active = on
      clearTimeout(hold)
      if (on) cycle()
      else if (shown !== base) dissolveTo(base)
    }

    fit()
    // the text's font may still be loading: draw again once it's in
    settle()
    document.fonts?.ready.then(() => { cache.clear(); dotsCache.clear(); plan = null; settle() })

    const ro = new ResizeObserver(() => { fit(); settle() })
    ro.observe(cell)
    const enter = () => setActive(true)
    const leave = () => setActive(false)
    cell.addEventListener('mouseenter', enter)
    cell.addEventListener('mouseleave', leave)
    // the mobile auto-light (and taps) toggle .is-lit on the cell
    const mo = new MutationObserver(() => {
      if (cell.matches(':hover')) return
      setActive(cell.classList.contains('is-lit'))
    })
    mo.observe(cell, { attributes: true, attributeFilter: ['class'] })
    // the hover changes the text colour: redraw in the new ink once it lands
    const recolour = () => { cache.clear(); if (!moving) settle() }
    cell.addEventListener('transitionend', recolour)

    return () => {
      cancelAnimationFrame(raf)
      clearTimeout(hold)
      ro.disconnect()
      mo.disconnect()
      cell.removeEventListener('mouseenter', enter)
      cell.removeEventListener('mouseleave', leave)
      cell.removeEventListener('transitionend', recolour)
    }
  }, [base, greetings])

  return (
    <div ref={cellRef} className={`${className} pixel-greeting`}>
      <span ref={textRef} className="pg-text">{base}</span>
      <canvas ref={canvasRef} className="pg-canvas" aria-hidden="true" />
    </div>
  )
}
