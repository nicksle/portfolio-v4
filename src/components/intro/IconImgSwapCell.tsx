import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import type { CSSProperties, ReactNode } from 'react'
import './IconImgSwapCell.css'

export interface IconImgSwapCellProps {
  /** Shown at rest. */
  icon: ReactNode
  /** Revealed on hover, whole at first, then grown to fill the cell. */
  image: string
  imageAlt?: string
  cellId?: string
  className?: string
  /** Fires on hover-in — used to shuffle which photo shows next. */
  onHover?: () => void
}

/* How long the whole photo shows before it grows to fill the cell */
const SCALE_DELAY_MS = 220
/* The photo's margin inside the cell: whole, then grown */
const PAD_SHOWN = 12
const PAD_GROWN = 2

/**
 * Hover (or a tap, which lights the cell): the icon lifts away and the
 * photo comes up whole, at its own shape; a beat later it grows to fill
 * the cell. The photo sits in a frame that changes size, and fills that
 * frame by cropping (cover), so the growth is one smooth move: no jump
 * from showing the whole photo to cropping it.
 */
export function IconImgSwapCell({
  icon,
  image,
  imageAlt = '',
  cellId = '',
  className = '',
  onHover,
}: IconImgSwapCellProps) {
  const [isHovered, setIsHovered] = useState(false)
  const [isScaled, setIsScaled] = useState(false)
  const [cell, setCell] = useState({ w: 0, h: 0 })
  const [ratio, setRatio] = useState(1)
  const rootRef = useRef<HTMLDivElement>(null)
  const onHoverRef = useRef(onHover)
  onHoverRef.current = onHover

  /* Also follow the cell's lit state, which is how touch screens "hover":
     the focus line or a tap puts .is-lit on the cell. */
  useEffect(() => {
    const gridCell = rootRef.current?.closest('.grid-cell')
    if (!gridCell) return
    let lit = gridCell.classList.contains('is-lit')
    const observer = new MutationObserver(() => {
      const now = gridCell.classList.contains('is-lit')
      if (now === lit) return
      lit = now
      setIsHovered(now)
      if (now) onHoverRef.current?.()
    })
    observer.observe(gridCell, { attributes: true, attributeFilter: ['class'] })
    return () => observer.disconnect()
  }, [])

  /* The cell's size, for the frame's two sizes */
  useLayoutEffect(() => {
    const el = rootRef.current
    if (!el) return
    const measure = () => setCell({ w: el.clientWidth, h: el.clientHeight })
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  useEffect(() => {
    if (!isHovered) {
      setIsScaled(false)
      return
    }
    const timer = window.setTimeout(() => setIsScaled(true), SCALE_DELAY_MS)
    return () => window.clearTimeout(timer)
  }, [isHovered])

  const enter = () => {
    setIsHovered(true)
    onHover?.()
  }

  /* The frame: the photo's own shape fitted inside the cell, or the cell */
  let frame: CSSProperties = {}
  if (cell.w && cell.h) {
    if (isScaled) {
      frame = { width: cell.w - PAD_GROWN * 2, height: cell.h - PAD_GROWN * 2 }
    } else {
      const aw = cell.w - PAD_SHOWN * 2, ah = cell.h - PAD_SHOWN * 2
      const w = Math.min(aw, ah * ratio)
      frame = { width: w, height: w / ratio }
    }
  }

  return (
    <div
      ref={rootRef}
      className={`icon-img-swap-cell ${className}`.trim()}
      id={cellId || undefined}
      onMouseEnter={enter}
      onMouseLeave={() => setIsHovered(false)}
      onFocus={enter}
      onBlur={() => setIsHovered(false)}
      tabIndex={0}
    >
      <div className={`swap-icon ${isHovered ? 'hidden' : ''}`}>{icon}</div>
      <div className={`swap-frame ${isHovered ? 'visible' : ''} ${isScaled ? 'scaled' : ''}`} style={frame}>
        <img
          src={image}
          alt={imageAlt}
          decoding="async"
          className="swap-image"
          onLoad={(e) => {
            const im = e.currentTarget
            if (im.naturalWidth && im.naturalHeight) setRatio(im.naturalWidth / im.naturalHeight)
          }}
        />
      </div>
    </div>
  )
}

export default IconImgSwapCell
