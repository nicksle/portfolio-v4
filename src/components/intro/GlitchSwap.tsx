import { useEffect, useRef } from 'react'
import './GlitchSwap.css'

const GLYPHS = '/\\_-=+*<>'

/**
 * Text that glitches from one string to another: each letter flickers
 * between old, new and a stray glyph, with a faint jitter and colour split, and locks
 * into its new letter at its own random moment, so the word re-forms out
 * of order. Reverses when `active` turns off. Under reduced motion it just
 * swaps.
 */
export function GlitchSwap({ from, to, active, className = '' }: { from: string; to: string; active: boolean; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null)
  const shown = useRef(from)
  const raf = useRef(0)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const target = active ? to : from
    const start = shown.current
    cancelAnimationFrame(raf.current)
    if (target === start && !el.classList.contains('is-glitching')) return
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    if (reduce) {
      el.textContent = target
      shown.current = target
      return
    }
    const len = Math.max(start.length, target.length)
    // each letter: when it starts breaking up, and when it locks in
    const plan = Array.from({ length: len }, () => {
      const begin = Math.random() * 90
      return { begin, end: begin + 90 + Math.random() * 200 }
    })
    const total = Math.max(...plan.map((p) => p.end))
    const t0 = performance.now()
    let lastSwap = 0
    let junk: string[] = []
    el.classList.add('is-glitching')
    const tick = (now: number) => {
      const t = now - t0
      // new junk glyphs every ~45ms, not every frame, so it reads as flicker
      if (now - lastSwap > 60 || !junk.length) {
        junk = plan.map(() => GLYPHS[(Math.random() * GLYPHS.length) | 0])
        lastSwap = now
      }
      let html = ''
      for (let i = 0; i < len; i++) {
        const p = plan[i]
        if (t >= p.end) html += esc(target[i] ?? '')
        else if (t >= p.begin) {
          const dx = ((Math.random() - 0.5) * 2.4).toFixed(1)
          // mostly the old or new letter flickering, now and then a stray glyph
          const r = Math.random()
          const ch = (r < 0.45 ? start[i] : r < 0.85 ? target[i] : junk[i]) ?? junk[i]
          html += `<span class="gs-bad" style="--dx:${dx}px">${esc(ch)}</span>`
        } else html += esc(start[i] ?? '')
      }
      el.innerHTML = html
      // the whole line slips sideways now and then
      el.style.setProperty('--slip', Math.random() < 0.06 ? `${((Math.random() - 0.5) * 4).toFixed(1)}px` : '0px')
      if (t < total) raf.current = requestAnimationFrame(tick)
      else {
        el.textContent = target
        el.style.setProperty('--slip', '0px')
        el.classList.remove('is-glitching')
        shown.current = target
      }
    }
    raf.current = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf.current)
  }, [active, from, to])

  return (
    <span className={`glitch-swap ${className}`.trim()} aria-hidden="true" ref={ref}>
      {from}
    </span>
  )
}

export default GlitchSwap
