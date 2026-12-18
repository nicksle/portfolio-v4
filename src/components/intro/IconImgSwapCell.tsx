import { useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import './IconImgSwapCell.css'

export interface IconImgSwapCellProps {
  /** Shown at rest. */
  icon: ReactNode
  /** Revealed on hover; scales up after a beat. */
  image: string
  imageAlt?: string
  cellId?: string
  className?: string
  /** Fires on hover-in — used to shuffle which photo shows next. */
  onHover?: () => void
}

const SCALE_DELAY_MS = 1000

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
  const rootRef = useRef<HTMLDivElement>(null)
  const onHoverRef = useRef(onHover)
  onHoverRef.current = onHover

  /* Also follow the cell's lit state, which is how touch screens "hover":
     the focus line or a tap puts .is-lit on the cell. */
  useEffect(() => {
    const cell = rootRef.current?.closest('.grid-cell')
    if (!cell) return
    let lit = cell.classList.contains('is-lit')
    const observer = new MutationObserver(() => {
      const now = cell.classList.contains('is-lit')
      if (now === lit) return
      lit = now
      setIsHovered(now)
      if (now) onHoverRef.current?.()
    })
    observer.observe(cell, { attributes: true, attributeFilter: ['class'] })
    return () => observer.disconnect()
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
      <img
        src={image}
        alt={imageAlt}
        loading="lazy"
        decoding="async"
        className={`swap-image ${isHovered ? 'visible' : ''} ${isScaled ? 'scaled' : ''}`}
      />
    </div>
  )
}

export default IconImgSwapCell
