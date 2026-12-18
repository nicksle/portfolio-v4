import { useEffect } from 'react'
import type { RefObject } from 'react'
import { createRefraction } from './refraction'

/**
 * Touch screens have no hover, so on mobile the "pointer" is a focus line
 * across the screen: whichever .grid-cell crosses it is lit, exactly as if
 * hovered (.is-lit, --lit, --nx/--ny, --refract — the same inputs
 * useGlassPointer sets on desktop, so glass.css and the V3 hover styles
 * need nothing extra).
 *
 * As the cell slides past the line, --ny runs from -1 to 1, so the light in
 * its glow sweeps through it with the scroll.
 *
 * Tapping a cell lights it straight away and holds it until the page has
 * scrolled on by `releaseAfter` px. Tapping the lit cell again re-lights it,
 * which reshuffles cells like the cat and SF photos.
 */
export function useGlassFocus(
  root: RefObject<HTMLElement | null>,
  enabled: boolean,
  { line = 0.46, releaseAfter = 80 } = {},
) {
  useEffect(() => {
    const el = root.current
    if (!el || !enabled) return

    const refraction = createRefraction({ radius: 0, band: 28, strength: 10, fringe: 0.25 })
    let active: HTMLElement | null = null
    let held: { cell: HTMLElement; y: number } | null = null
    let frame = 0

    const release = (cell: HTMLElement | null) => {
      if (!cell) return
      cell.classList.remove('is-lit')
      cell.style.setProperty('--lit', '0')
      cell.style.setProperty('--nx', '0')
      cell.style.setProperty('--ny', '0')
    }

    const light = (cell: HTMLElement) => {
      cell.style.setProperty('--refract', refraction.assign(cell.offsetWidth, cell.offsetHeight))
      cell.classList.add('is-lit')
      cell.style.setProperty('--lit', '1')
    }

    const setActive = (cell: HTMLElement | null) => {
      if (cell === active) return
      release(active)
      active = cell
      if (cell) light(cell)
    }

    const cells = () => Array.from(el.querySelectorAll<HTMLElement>('.grid-cell'))

    const update = () => {
      frame = 0
      if (held && Math.abs(window.scrollY - held.y) > releaseAfter) held = null

      const y = window.innerHeight * line
      if (!held) {
        // The cell under the line, else the nearest one to it
        let best: HTMLElement | null = null
        let bestD = Infinity
        for (const c of cells()) {
          const r = c.getBoundingClientRect()
          if (r.bottom < 0 || r.top > window.innerHeight) continue
          const d = y < r.top ? r.top - y : y > r.bottom ? y - r.bottom : 0
          // Among cells on the line, prefer the one whose middle is closest
          const score = d === 0 ? Math.abs(r.left + r.width / 2 - window.innerWidth / 2) / 1e4 : d
          if (score < bestD) { bestD = score; best = c }
        }
        setActive(bestD < 24 ? best : null)
      }

      if (active) {
        const r = active.getBoundingClientRect()
        const ny = Math.max(-1, Math.min(1, ((y - r.top) / r.height) * 2 - 1))
        active.style.setProperty('--ny', ny.toFixed(3))
        active.style.setProperty('--nx', (ny * -0.35).toFixed(3))
      }
    }

    const schedule = () => { if (!frame) frame = requestAnimationFrame(update) }

    const onTap = (event: MouseEvent) => {
      const cell = (event.target as Element | null)?.closest<HTMLElement>('.grid-cell')
      if (!cell || !el.contains(cell)) return
      held = { cell, y: window.scrollY }
      if (cell === active) {
        // Re-light: off, then on next frame, so cells that shuffle do so
        release(cell)
        requestAnimationFrame(() => { if (active === cell) light(cell) })
      } else {
        setActive(cell)
      }
      schedule()
    }

    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    el.addEventListener('click', onTap)
    schedule()

    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
      el.removeEventListener('click', onTap)
      release(active)
      refraction.destroy()
    }
  }, [root, enabled, line, releaseAfter])
}
