import { useEffect, useRef } from 'react'
import './TypeSwap.css'

/**
 * Text that retypes itself: on `active` it backspaces to what the two
 * strings share and types the other one out, with a caret that blinks once
 * it's done; turning off types the first string back. Under reduced motion
 * it just swaps.
 */
export function TypeSwap({ from, to, active, className = '' }: { from: string; to: string; active: boolean; className?: string }) {
  const root = useRef<HTMLSpanElement>(null)
  const txt = useRef<HTMLSpanElement>(null)
  const timer = useRef(0)

  useEffect(() => {
    const el = txt.current
    const host = root.current
    if (!el || !host) return
    const target = active ? to : from
    window.clearTimeout(timer.current)
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      el.textContent = target
      host.classList.toggle('is-typed', active)
      return
    }
    const step = () => {
      const cur = el.textContent ?? ''
      if (cur === target) {
        host.classList.remove('is-typing')
        host.classList.toggle('is-typed', active)
        return
      }
      host.classList.add('is-typing')
      host.classList.remove('is-typed')
      if (!target.startsWith(cur)) {
        el.textContent = cur.slice(0, -1)
        timer.current = window.setTimeout(step, 26)
      } else {
        el.textContent = target.slice(0, cur.length + 1)
        timer.current = window.setTimeout(step, 34 + Math.random() * 40)
      }
    }
    step()
    return () => window.clearTimeout(timer.current)
  }, [active, from, to])

  return (
    <span className={`type-swap ${className}`.trim()} ref={root} aria-hidden="true">
      <span ref={txt}>{from}</span>
      <span className="ts-caret" />
    </span>
  )
}

export default TypeSwap
