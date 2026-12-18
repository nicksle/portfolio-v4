import { useEffect } from 'react'
import type { RefObject } from 'react'
import { createRefraction } from './refraction'

const clamp = (v: number) => Math.max(-1, Math.min(1, v))

/**
 * Drives the glass from the pointer with CSS variables, so every visual
 * decision stays in glass.css. On the hovered .grid-cell it sets:
 *   --nx, --ny   pointer position inside the cell, -1..1 from the centre
 *   --lit        1 while hovered, 0 otherwise
 *   --refract    url() of an edge-refraction filter sized to this cell
 *
 * All three are registered with @property, so CSS eases them back to rest
 * when the pointer leaves. This hook only ever sets targets, and only on
 * the one cell under the pointer: nothing it does reaches a neighbour.
 *
 * Touch (a tablet showing the desktop grid): there's no hover, so a tap
 * lights the cell under the finger and keeps it lit after the finger lifts.
 * Tapping another cell moves the light; tapping the lit cell re-lights it
 * (so the cat and SF photos reshuffle); tapping outside the grid clears it.
 */
export function useGlassPointer(root: RefObject<HTMLElement | null>, enabled: boolean) {
  useEffect(() => {
    const el = root.current
    if (!el || !enabled) return

    let active: HTMLElement | null = null
    let rect: DOMRect | null = null
    let frame = 0
    let x = 0
    let y = 0
    const refraction = createRefraction({ radius: 0, band: 40, strength: 15, fringe: 0.25 })

    const release = (cell: HTMLElement | null) => {
      if (!cell) return
      cell.classList.remove('is-lit')
      cell.style.setProperty('--nx', '0')
      cell.style.setProperty('--ny', '0')
      cell.style.setProperty('--lit', '0')
    }

    const paint = () => {
      frame = 0
      if (!active || !rect) return
      const nx = clamp(((x - rect.left) / rect.width) * 2 - 1)
      const ny = clamp(((y - rect.top) / rect.height) * 2 - 1)
      active.style.setProperty('--nx', nx.toFixed(3))
      active.style.setProperty('--ny', ny.toFixed(3))
    }

    const onMove = (event: PointerEvent) => {
      x = event.clientX
      y = event.clientY
      const cell = (event.target as Element | null)?.closest<HTMLElement>('.grid-cell') ?? null

      if (cell !== active) {
        release(active)
        active = cell
        rect = cell ? cell.getBoundingClientRect() : null
        if (cell) {
          // Layout size, not the on-screen box: the filter works in the
          // cell's own pixels, before the stage is scaled to fit.
          cell.style.setProperty('--refract', refraction.assign(cell.offsetWidth, cell.offsetHeight))
          cell.classList.add('is-lit')
          cell.style.setProperty('--lit', '1')
        }
      }
      if (!frame) frame = requestAnimationFrame(paint)
    }

    const onLeave = (event?: PointerEvent) => {
      // A finger lifting also fires pointerleave; a tapped cell stays lit
      if (event && event.pointerType !== 'mouse') return
      release(active)
      active = null
      rect = null
    }

    const onTouchDown = (event: PointerEvent) => {
      if (event.pointerType === 'mouse') return
      const cell = (event.target as Element | null)?.closest<HTMLElement>('.grid-cell') ?? null
      if (cell && cell === active) {
        // Re-light: off now, on next frame
        release(cell)
        requestAnimationFrame(() => {
          if (active !== cell) return
          cell.classList.add('is-lit')
          cell.style.setProperty('--lit', '1')
        })
      }
      onMove(event)
    }

    // A tap anywhere outside the grid puts the light out
    const onOutsideDown = (event: PointerEvent) => {
      if (event.pointerType === 'mouse' || el.contains(event.target as Node)) return
      release(active)
      active = null
      rect = null
    }

    el.addEventListener('pointermove', onMove)
    el.addEventListener('pointerleave', onLeave)
    el.addEventListener('pointerdown', onTouchDown)
    document.addEventListener('pointerdown', onOutsideDown)
    return () => {
      cancelAnimationFrame(frame)
      el.removeEventListener('pointermove', onMove)
      el.removeEventListener('pointerleave', onLeave)
      el.removeEventListener('pointerdown', onTouchDown)
      document.removeEventListener('pointerdown', onOutsideDown)
      onLeave()
      refraction.destroy()
    }
  }, [root, enabled])
}
