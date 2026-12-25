import { useEffect, useRef } from 'react'

/* Timing (ms) */
const DISSOLVE = 760      // one pixel dissolve, from one greeting to the next
const HOLD = 1500         // how long each greeting stays while the cell is active
/* The biggest pixel block, mid-dissolve, as a share of the text's height */
const MAX_BLOCK = 0.16

/**
 * "Hello world!" that dissolves into pixels and resolves into the same
 * greeting in other languages, one after another, while the cell is hovered
 * or lit (the mobile auto-light). On leaving, it dissolves back.
 *
 * The dissolve: the text breaks into square blocks that grow to their
 * largest at the midpoint, each block flips to the next greeting at its own
 * random moment, then the blocks shrink back into crisp text. It draws on a
 * canvas laid over the cell; the real text stays underneath (hidden from
 * sight, not from screen readers), and its computed font and colour are what
 * the canvas draws with, so the look and theme stay in step with the CSS.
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
    const small = document.createElement('canvas')
    const sctx = small.getContext('2d', { willReadFrequently: true })!
    const cache = new Map<string, HTMLCanvasElement>()

    const fit = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      const r = cell.getBoundingClientRect()
      W = Math.max(1, Math.round(r.width * dpr))
      H = Math.max(1, Math.round(r.height * dpr))
      canvas.width = W
      canvas.height = H
      cache.clear()
    }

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

    /* a fixed random number per block, so a block's moment to flip holds
       steady from frame to frame at the same block size */
    const rand = (x: number, y: number, b: number) => {
      let h = (x * 374761393 + y * 668265263 + b * 2147483647) | 0
      h = Math.imul(h ^ (h >>> 13), 1274126177)
      return ((h ^ (h >>> 16)) >>> 0) / 4294967295
    }

    const draw = (from: string, to: string, t: number) => {
      ctx.clearRect(0, 0, W, H)
      const fontPx = parseFloat(getComputedStyle(text).fontSize) * dpr
      const b = Math.round(fontPx * MAX_BLOCK * Math.sin(Math.PI * t))
      if (b < 2) { ctx.drawImage(sharp(t < 0.5 ? from : to), 0, 0); return }
      // both greetings shrunk to one pixel per block, then block by block:
      // each shows the old greeting until its own random moment, then the new
      const w = Math.ceil(W / b), h = Math.ceil(H / b)
      small.width = w
      small.height = h
      sctx.imageSmoothingEnabled = true
      sctx.clearRect(0, 0, w, h)
      sctx.drawImage(sharp(from), 0, 0, w * b, h * b, 0, 0, w, h)
      const a = sctx.getImageData(0, 0, w, h)
      sctx.clearRect(0, 0, w, h)
      sctx.drawImage(sharp(to), 0, 0, w * b, h * b, 0, 0, w, h)
      const z = sctx.getImageData(0, 0, w, h)
      const flip = Math.min(1, Math.max(0, (t - 0.18) / 0.64))   // share of blocks already on the new greeting
      const out = a.data, nb = z.data
      for (let y = 0; y < h; y++) {
        for (let x = 0; x < w; x++) {
          const i = (y * w + x) * 4
          const src = rand(x, y, b) < flip ? nb : out
          // hard pixels: a block is either ink or not
          const on = src[i + 3] > 50
          out[i] = src[i]; out[i + 1] = src[i + 1]; out[i + 2] = src[i + 2]
          out[i + 3] = on ? 255 : 0
        }
      }
      sctx.putImageData(a, 0, 0)
      ctx.imageSmoothingEnabled = false
      ctx.drawImage(small, 0, 0, w, h, 0, 0, w * b, h * b)
    }

    // ---- sequencing -------------------------------------------------------
    let shown = base          // the greeting on screen when nothing is moving
    let next = 0              // which greeting comes next
    let active = false
    let raf = 0, hold = 0
    let moving = false

    const settle = () => draw(shown, shown, 0)

    const dissolveTo = (to: string, then?: () => void) => {
      cancelAnimationFrame(raf)
      if (reduce) { shown = to; settle(); then?.(); return }
      const from = shown
      const start = performance.now()
      moving = true
      const step = (now: number) => {
        const t = Math.min(1, (now - start) / DISSOLVE)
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
    document.fonts?.ready.then(() => { cache.clear(); settle() })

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
