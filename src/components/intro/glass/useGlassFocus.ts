import { useEffect } from 'react'
import type { RefObject } from 'react'
import { createRefraction } from './refraction'

/**
 * Touch screens have no hover, so on mobile the cells light themselves:
 * one cell of the panel on screen after another, in a random order (every
 * cell once a round, reshuffled each round), each lit for a beat exactly
 * as if hovered (.is-lit, --lit, --refract: the same inputs
 * useGlassPointer sets on desktop, so the hover styles need nothing extra),
 * Buttons (↓, ↑, sound, the logo) and empty cells are never lit.
 *
 * Tapping a cell lights it straight away and holds it for a while; the
 * cascade then carries on from the cell after it. Tapping the lit cell
 * again re-lights it, which reshuffles cells like the cat and SF photos.
 * The cascade only runs while some of the panel is on screen.
 */
export function useGlassFocus(
  root: RefObject<HTMLElement | null>,
  enabled: boolean,
  { dwell = 1700, hold = 4000, delay = 2200 } = {},
) {
  useEffect(() => {
    const el = root.current
    if (!el || !enabled) return

    const refraction = createRefraction({ radius: 0, band: 28, strength: 10, fringe: 0.25 })
    let active: HTMLElement | null = null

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

    /* The cells of the panel on screen that have something to show */
    const cascadeCells = () => {
      const vh = window.innerHeight
      if (el.classList.contains('is-docked')) return []      // it's the header now
      return Array.from(el.querySelectorAll<HTMLElement>('.grid-cell'))
        .filter((c) => {
          if (c.matches('.clickable, .sound-cell, .svg-cell, button') || c.childElementCount === 0) return false
          if (c.closest('[inert]')) return false             // the panel that isn't showing
          const r = c.getBoundingClientRect()
          return r.width > 0 && r.bottom > vh * 0.08 && r.top < vh * 0.92
        })
        .map((c) => ({ c, r: c.getBoundingClientRect() }))
        .sort((p, q) => (Math.abs(p.r.top - q.r.top) > 8 ? p.r.top - q.r.top : p.r.left - q.r.left))
        .map((x) => x.c)
    }

    /* Random order, without repeats: each round lights every cell once,
       shuffled (a fresh shuffle each round, never starting on the cell
       that just ended the last) */
    let queue: HTMLElement[] = []
    const shuffle = <T,>(a: T[]) => {
      for (let i = a.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1))
        ;[a[i], a[j]] = [a[j], a[i]]
      }
      return a
    }

    let timer = 0
    let holdUntil = 0
    const step = () => {
      timer = window.setTimeout(step, dwell)
      if (performance.now() < holdUntil) return
      const list = cascadeCells()
      if (!list.length) { setActive(null); queue = []; return }
      queue = queue.filter((c) => list.includes(c))   // the panel may have changed
      if (!queue.length) {
        queue = shuffle(list.filter((c) => c !== active))
        if (!queue.length) queue = list
      }
      setActive(queue.shift() ?? null)
    }

    const onTap = (event: MouseEvent) => {
      const cell = (event.target as Element | null)?.closest<HTMLElement>('.grid-cell')
      if (!cell || !el.contains(cell) || cell.matches('.clickable, .sound-cell, button')) return
      holdUntil = performance.now() + hold
      queue = queue.filter((c) => c !== cell)
      window.clearTimeout(timer)
      timer = window.setTimeout(step, hold)
      if (cell === active) {
        // Re-light: off, then on next frame, so cells that shuffle do so
        release(cell)
        requestAnimationFrame(() => { if (active === cell) light(cell) })
      } else {
        setActive(cell)
      }
    }

    el.addEventListener('click', onTap)
    // a beat first, so the panel's own entrance plays before the cascade
    timer = window.setTimeout(step, delay)

    return () => {
      window.clearTimeout(timer)
      el.removeEventListener('click', onTap)
      release(active)
      refraction.destroy()
    }
  }, [root, enabled, dwell, hold, delay])
}
