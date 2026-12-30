import { useEffect } from 'react'
import type { CSSProperties, ReactNode, RefObject } from 'react'

/**
 * A fixed-size canvas scaled to cover its tile, so a scene is drawn once in
 * its own pixels. The whole scene is one picture to a screen reader.
 */
export function Stage({ hostRef, width, height, label, className, beat, children }: {
  hostRef: RefObject<HTMLDivElement | null>
  width: number
  height: number
  label: string
  className: string
  beat: number
  children: ReactNode
}) {
  useEffect(() => {
    const el = hostRef.current
    if (!el) return
    const fit = () => el.style.setProperty('--s', String(Math.max(el.offsetWidth / width, el.offsetHeight / height)))
    fit()
    const ro = new ResizeObserver(fit)
    ro.observe(el)
    return () => ro.disconnect()
  }, [hostRef, width, height])
  return (
    <div ref={hostRef} className={`lv ${className}`} data-beat={beat} role="img" aria-label={label}>
      <div className="lv-stage" aria-hidden="true" style={{ width, height } as CSSProperties}>{children}</div>
    </div>
  )
}

/** The pointer. `at` is its tip in stage pixels; `down` is a press. */
export function Cursor({ at, down }: { at: readonly [number, number]; down?: boolean }) {
  return (
    <svg className="lv-cursor" data-down={down || undefined} viewBox="0 0 24 28" width="24" height="28"
      style={{ translate: `${at[0]}px ${at[1]}px` }}>
      <path d="M3 2v19.5l5-4.7 3.2 7.6 3.9-1.7-3.2-7.4h6.9z" fill="#111" stroke="#fff" strokeWidth="1.8" strokeLinejoin="round" />
    </svg>
  )
}
