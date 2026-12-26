import { useEffect, useRef } from 'react'

/* Timing */
const MORPH = 1300          // ms, text → globe or globe → text
const SPIN = 11000          // ms per full turn of the globe
const TILT = 0.38           // rad, the globe's axial tilt (about 22°)

/** The globe's looks: a wireframe of rings and meridians, an even field of
    dots, or dotted continents. 'cycle' shows the next look on each hover. */
export type GlobeLook = 'wire' | 'dots' | 'land'
const LOOKS: GlobeLook[] = ['wire', 'dots', 'land']

/* Land, 128×64 equirectangular, one bit per cell (Natural Earth 110m) */
const LAND_B64 = 'AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA+AH/AAAAAAAAAAAAAAAAwH///wHAAwAABgAAAAAAYAAO//8BIAAAADAAAAAAAAAAA/D/AQAAEIB/AAAAAADYdz/w/wAAAAz//z8cAOD/P8nlwH8AwB9A+////+/v////weMHBvCv////////yP///8DBAQB4/////////+D3/z9wAAEAPP//////fxwAA/9/4AMAQDD+/////wMDAAD8//cHAOCI//////+AAwAA+P/3DwDA////////BwAAAPj//xgAgP///////wcAAADw//8HAID/3/n///8FAAAA8P9/AACg18P9////DAAAAPD/PwAA4KD/+///PwAAAADw/x8AAOAQ//n//zMCAAAA4P8fAADAD+D///+jAwAAAMD/BwAA4J/w////RwAAAAAAvwQAAPD///3//wcAAAAAAB4YAAD4/+/7//8HAAAAAAAcAAAA/P/fD///AwAAAAAAGBEAAPz/3x9+PgAAAAAAALhRAQD8/78PPDwAAAAAAACAAwAA/P+/Awx4AAAAAAAAAAIAAPz//wAIeAAAAAAAAACkAwD4//8DCCAAAAAAAAAA8AcA8P//AxAIEAAAAAAAAPA/AAD4/wEAFAIAAAAAAADwPwAA+P8AAIgzAAAAAAAA+P8AAPh/AACQjQAAAAAAAPj/BwDwPwAAMAgPAAAAAADw/w8A4D8AAMAADgAAAAAA8P8HAOA/AAAABBAAAAAAAOD/AwDgPwIAAMAFAAAAAADg/wMA8D8CAADwDAAAAAAAgP8DAPAfAwAA+A8AAAAAAID/AQDgDwEAAP4fAAAAAACA/wAA4B8BAAD/PwAAAAAAgH8AAOAPAAAA/z8AAAAAAIA/AADABwAAAP5/AAAAAACAHwAAwAMAAAAePwAAAAAAwA8AAAAAAAAAAD4AAAAAAMAPAAAAAAAAAAAUQAAAAADAAwAAAAAAAAAACEAAAAAAwAEAAAAAAAAAAAAQAAAAAOAAAAAAAAAAAAAAAAAAAADgAAAAAAAAAQAAAAAAAAAA4AQAAAAAAAAAAAAAAAAAAIABAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAgAAAAAIABABAAAAAAAAAAEAAACQ//H//38AAAAAAOADAPD////+////HwCA//H/AwD8/////////wcA////HwDg//////////8DAPD//x/kwP//////////AQD8////9////////////wf//////////////////////////////////////////w=='
let landBits: Uint8Array | null = null
const isLand = (lat: number, lon: number) => {
  if (!landBits) landBits = Uint8Array.from(atob(LAND_B64), (ch) => ch.charCodeAt(0))
  const x = Math.min(127, Math.floor(((lon + Math.PI) / (2 * Math.PI)) * 128))
  const y = Math.min(63, Math.floor(((Math.PI / 2 - lat) / Math.PI) * 64))
  const i = y * 128 + x
  return (landBits[i >> 3] >> (i & 7)) & 1
}

/** k points spread evenly over the sphere (a Fibonacci lattice) */
const fibonacci = (k: number) => {
  const pts: { x: number; y: number; z: number; lat: number; lon: number }[] = []
  const g = Math.PI * (3 - Math.sqrt(5))
  for (let i = 0; i < k; i++) {
    const y = 1 - ((i + 0.5) / k) * 2
    const r = Math.sqrt(1 - y * y)
    const th = g * i
    const x = Math.cos(th) * r, z = Math.sin(th) * r
    pts.push({ x, y, z, lat: Math.asin(y), lon: Math.atan2(x, z) })
  }
  return pts
}

type Pt = { x: number; y: number }
type P3 = { x: number; y: number; z: number }

/**
 * "Hello world!" that, while the cell is hovered or lit (the mobile
 * auto-light), flies apart particle by particle and regroups as a spinning
 * dotted globe, with rows of the greeting in other languages scrolling
 * behind it, row by row in opposite directions. On leaving, the globe's
 * dots fly back into "Hello world!" and the rows fade away.
 *
 * The text is sampled into a field of dots; the globe is the same number
 * of dots laid along its latitude rings and meridians. Each dot keeps its
 * partner from one to the other, left to right, so the morph reads as one
 * sweep. A morph can be turned around midway: it always starts from where
 * the dots are now.
 *
 * It draws on a canvas laid over the cell. The real text stays underneath
 * (hidden from sight, not from screen readers), and its computed font and
 * colour are what the canvas draws with, so the look and theme stay in step
 * with the CSS.
 */
export function PixelGreeting({ base, greetings, look: lookProp = 'wire', className = '' }: {
  base: string
  greetings: readonly string[]
  look?: GlobeLook | 'cycle'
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

    // ---- sizes and the crisp text -----------------------------------------
    let W = 0, H = 0, dpr = 1
    let textCanvas: HTMLCanvasElement | null = null
    let dots: Pt[] = []          // the text's dots, left to right
    let sphere: P3[] = []        // the globe's dots, paired with dots[] by index

    const fontPx = () => parseFloat(getComputedStyle(text).fontSize) * dpr
    /** the dot spacing: finer for small text, never under 2 device px */
    const gap = () => Math.max(2, Math.round(fontPx() / 24))

    const drawText = () => {
      const cs = getComputedStyle(text)
      const c = document.createElement('canvas')
      c.width = W
      c.height = H
      const g = c.getContext('2d')!
      let size = parseFloat(cs.fontSize) * dpr
      const font = (px: number) => `${cs.fontStyle} ${cs.fontWeight} ${px}px ${cs.fontFamily}`
      g.font = font(size)
      const room = W * 0.88
      const w = g.measureText(base).width
      if (w > room) { size *= room / w; g.font = font(size) }
      g.fillStyle = cs.color
      g.textAlign = 'center'
      g.textBaseline = 'middle'
      g.fillText(base, W / 2, H / 2 + size * 0.04)
      return c
    }

    /** The globe's dots: along 5 latitude rings and 12 meridians, spaced
        evenly by length, as many as the text has */
    const makeSphere = (n: number, look: GlobeLook): P3[] => {
      if (look === 'dots') return fibonacci(n).sort((a, b) => a.x - b.x)
      if (look === 'land') {
        // land is about 29% of the surface: lay a finer lattice and keep the
        // points on land, then thin them to exactly n
        const land = fibonacci(Math.round(n * 3.6)).filter((p) => isLand(p.lat, p.lon))
        const out: P3[] = []
        for (let i = 0; i < n; i++) out.push(land[Math.floor((i * land.length) / n)])
        return out.sort((a, b) => a.x - b.x)
      }
      const lats = [-60, -30, 0, 30, 60].map((d) => (d * Math.PI) / 180)
      const mers = Array.from({ length: 12 }, (_, i) => (i * Math.PI) / 6)
      // each ring's length is cos(lat)·2π; each meridian (pole to pole) is π
      const ringLen = lats.map((l) => Math.cos(l) * 2 * Math.PI)
      const total = ringLen.reduce((a, b) => a + b, 0) + mers.length * Math.PI
      const pts: P3[] = []
      lats.forEach((lat, i) => {
        const k = Math.max(6, Math.round((n * ringLen[i]) / total))
        for (let j = 0; j < k; j++) {
          const lon = (j / k) * Math.PI * 2
          pts.push({ x: Math.cos(lat) * Math.sin(lon), y: Math.sin(lat), z: Math.cos(lat) * Math.cos(lon) })
        }
      })
      mers.forEach((lon) => {
        const k = Math.max(6, Math.round((n * Math.PI) / total))
        for (let j = 1; j < k; j++) {
          const lat = -Math.PI / 2 + (j / k) * Math.PI
          pts.push({ x: Math.cos(lat) * Math.sin(lon), y: Math.sin(lat), z: Math.cos(lat) * Math.cos(lon) })
        }
      })
      // exactly n: trim evenly, or repeat from the start
      const out: P3[] = []
      for (let i = 0; i < n; i++) out.push(pts[Math.floor((i * pts.length) / n)])
      // pair left to right with the text: order by where each dot first shows
      return out.sort((a, b) => a.x - b.x)
    }

    // ---- the morph state ---------------------------------------------------
    let mode: 'text' | 'globe' = 'text'     // where the dots are heading
    let pos: Pt[] = []                      // where each dot is now
    let from: Pt[] = []                     // where each dot was when the morph began
    let start = 0                           // when the morph began
    let raf = 0
    let spun = false
    let lookIdx = lookProp === 'cycle' ? -1 : LOOKS.indexOf(lookProp)
    const look = () => LOOKS[Math.max(0, lookIdx)]
    const t0 = performance.now()

    const fit = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      const r = cell.getBoundingClientRect()
      W = Math.max(1, Math.round(r.width * dpr))
      H = Math.max(1, Math.round(r.height * dpr))
      canvas.width = W
      canvas.height = H
      textCanvas = drawText()
      const g = gap()
      const img = textCanvas.getContext('2d')!.getImageData(0, 0, W, H).data
      dots = []
      for (let x = Math.floor(g / 2); x < W; x += g) {
        for (let y = Math.floor(g / 2); y < H; y += g) {
          if (img[(y * W + x) * 4 + 3] > 110) dots.push({ x, y })
        }
      }
      sphere = makeSphere(Math.max(dots.length, 1), look())
      pos = dots.map((d) => ({ ...d }))
      from = pos.map((p) => ({ ...p }))
    }

    const radius = () => Math.min(H * 0.4, W * 0.3)

    /** Where globe dot p is at spin angle a: [x, y, depth 0 (back)–1 (front)] */
    const project = (p: P3, a: number): [number, number, number] => {
      const R = radius()
      const ca = Math.cos(a), sa = Math.sin(a)
      const x1 = p.x * ca + p.z * sa
      const z1 = -p.x * sa + p.z * ca
      const ct = Math.cos(TILT), st = Math.sin(TILT)
      const y2 = p.y * ct - z1 * st
      const z2 = p.y * st + z1 * ct
      // a little lean on the screen too, like a desk globe
      const lean = 0.18, cl = Math.cos(lean), sl = Math.sin(lean)
      const x3 = x1 * cl - y2 * sl
      const y3 = x1 * sl + y2 * cl
      return [W / 2 + x3 * R, H / 2 - y3 * R, (z2 + 1) / 2]
    }

    /* a fixed random number per dot, so its path holds from frame to frame */
    const rand = (i: number, salt: number) => {
      let h = (i * 374761393 + salt * 668265263) | 0
      h = Math.imul(h ^ (h >>> 13), 1274126177)
      return ((h ^ (h >>> 16)) >>> 0) / 4294967295
    }
    const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)

    const frame = (now: number) => {
      const a = reduce ? 0.6 : ((now - t0) / SPIN) * Math.PI * 2
      const t = reduce ? 1 : Math.min(1, (now - start) / MORPH)
      const g = gap()
      const ink = getComputedStyle(text).color
      ctx.clearRect(0, 0, W, H)

      // how far toward the globe the whole picture is (for the fades)
      const toward = mode === 'globe' ? t : 1 - t

      // the crisp text, fading out as it leaves and back in as it lands
      const textAlpha = mode === 'globe' ? 1 - Math.min(1, t / 0.12) : Math.max(0, (t - 0.88) / 0.12)
      if (textAlpha > 0 && textCanvas) {
        ctx.globalAlpha = textAlpha
        ctx.drawImage(textCanvas, 0, 0)
      }

      // a disc in the cell's colour behind the globe, so the rows of
      // greetings pass behind it rather than through it
      if (toward > 0.02) {
        ctx.globalAlpha = 0.92 * toward
        ctx.fillStyle = getComputedStyle(cell).backgroundColor
        ctx.beginPath()
        ctx.arc(W / 2, H / 2, radius() * 1.12, 0, Math.PI * 2)
        ctx.fill()
      }

      // a faint rim, so the dotted looks read as a ball
      if (look() !== 'wire' && toward > 0.02) {
        ctx.globalAlpha = 0.22 * toward
        ctx.strokeStyle = ink
        ctx.lineWidth = Math.max(1, dpr)
        ctx.beginPath()
        ctx.arc(W / 2, H / 2, radius(), 0, Math.PI * 2)
        ctx.stroke()
      }

      // the dots
      const dotsAlpha = mode === 'globe' ? Math.min(1, t / 0.12) : 1 - Math.max(0, (t - 0.88) / 0.12)
      ctx.fillStyle = ink
      const swing = fontPx() * 0.5
      for (let i = 0; i < dots.length; i++) {
        const [gx, gy, depth] = project(sphere[i], a)
        const target = mode === 'globe' ? { x: gx, y: gy } : dots[i]
        const delay = (dots[i].x / W) * 0.25 + rand(i, 3) * 0.08
        const k = ease(Math.min(1, Math.max(0, (t - delay) / 0.67)))
        const s = from[i] ?? dots[i]
        // bend each path through its own swing point
        const ang = rand(i, 1) * Math.PI * 2
        const amp = swing * (0.3 + rand(i, 2) * 0.7)
        const bx = (s.x + target.x) / 2 + Math.cos(ang) * amp
        const by = (s.y + target.y) / 2 + Math.sin(ang) * amp
        const u = 1 - k
        const x = u * u * s.x + 2 * u * k * bx + k * k * target.x
        const y = u * u * s.y + 2 * u * k * by + k * k * target.y
        pos[i] = { x, y }
        // on the globe, the far side is fainter and smaller
        const onGlobe = mode === 'globe' ? k : 1 - k
        const near = 1 - onGlobe + onGlobe * (0.15 + 0.85 * depth)
        ctx.globalAlpha = dotsAlpha * near
        const r = g * (0.9 - 0.3 * Math.sin(Math.PI * k)) * (1 - onGlobe * 0.4 * (1 - depth))
        ctx.fillRect(x - r / 2, y - r / 2, r, r)
      }
      ctx.globalAlpha = 1

      // the rows behind come in once the globe has fully formed
      if (mode === 'globe' && t >= 1 && !spun) { spun = true; cell.classList.add('is-spun') }

      // keep spinning while it's a globe; stop once it's text again
      if (mode === 'globe' || t < 1) raf = requestAnimationFrame(frame)
      else {
        raf = 0
        ctx.clearRect(0, 0, W, H)
        if (textCanvas) ctx.drawImage(textCanvas, 0, 0)
      }
    }

    const go = (to: 'text' | 'globe') => {
      if (to === mode) return
      mode = to
      if (to === 'globe' && lookProp === 'cycle') {
        lookIdx = (lookIdx + 1) % LOOKS.length
        sphere = makeSphere(Math.max(dots.length, 1), look())
      }
      if (to === 'text') { spun = false; cell.classList.remove('is-spun') }
      from = pos.map((p) => ({ ...p }))
      start = performance.now()
      cell.classList.toggle('is-globe', to === 'globe')
      if (!raf) raf = requestAnimationFrame(frame)
    }

    const settle = () => {
      if (raf) return
      ctx.clearRect(0, 0, W, H)
      if (textCanvas) ctx.drawImage(textCanvas, 0, 0)
    }

    fit()
    settle()
    // the text's font may still be loading: sample again once it's in
    document.fonts?.ready.then(() => { if (!raf) { fit(); settle() } })

    const ro = new ResizeObserver(() => { fit(); settle() })
    ro.observe(cell)
    const enter = () => go('globe')
    const leave = () => go('text')
    cell.addEventListener('mouseenter', enter)
    cell.addEventListener('mouseleave', leave)
    // the mobile auto-light (and taps) toggle .is-lit on the cell
    const mo = new MutationObserver(() => {
      if (cell.matches(':hover')) return
      go(cell.classList.contains('is-lit') ? 'globe' : 'text')
    })
    mo.observe(cell, { attributes: true, attributeFilter: ['class'] })
    // the hover changes the text colour: redraw the crisp text in the new ink
    const recolour = (e: TransitionEvent) => {
      if (e.target !== cell) return
      textCanvas = drawText()
      settle()
    }
    cell.addEventListener('transitionend', recolour)

    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
      mo.disconnect()
      cell.removeEventListener('mouseenter', enter)
      cell.removeEventListener('mouseleave', leave)
      cell.removeEventListener('transitionend', recolour)
    }
  }, [base, lookProp])

  // the rows behind the globe: each starts at a different greeting, and
  // every other row runs the other way
  const ROWS = 4
  const rows = Array.from({ length: ROWS }, (_, r) => {
    const n = greetings.length
    const list = Array.from({ length: n }, (_, i) => greetings[(i + r * 3) % n])
    return [...list, ...list]   // doubled, so the loop is seamless
  })

  return (
    <div ref={cellRef} className={`${className} pixel-greeting`}>
      <span ref={textRef} className="pg-text">{base}</span>
      <div className="pg-rows" aria-hidden="true">
        {rows.map((row, r) => (
          <div key={r} className={`pg-row${r % 2 ? ' is-rev' : ''}`}>
            <div className="pg-track" style={{ animationDuration: `${34 + r * 6}s` }}>
              {row.map((g, i) => <span key={i}>{g}</span>)}
            </div>
          </div>
        ))}
      </div>
      <canvas ref={canvasRef} className="pg-canvas" aria-hidden="true" />
    </div>
  )
}
