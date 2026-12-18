import { useEffect, useState } from 'react'

/**
 * A small switcher for comparing glow treatments on the real grid.
 * Pick with the buttons or keys 1–8. The choice is kept in the URL
 * (?glow=halo), so a variant can be linked or reloaded.
 *
 * Lab only: delete this component (and the data-glow default stays)
 * once a treatment is chosen.
 */
export const GLOWS = [
  { id: 'bloom',   label: 'Bloom',   note: 'Reference: light rising from the bottom' },
  { id: 'edge',    label: 'Edge',    note: 'Reference: light hugging the glass edge' },
  { id: 'rim',     label: 'Rim',     note: 'Bloom + edge, one colour' },
  { id: 'duo',     label: 'Duo',     note: 'Cell colour below, neighbouring hue on the edge' },
  { id: 'split',   label: 'Split',   note: 'Cell colour below, its opposite on the edge' },
  { id: 'sunset',  label: 'Sunset',  note: 'Bloom bands through three hues, white edge' },
  { id: 'palette', label: 'Palette', note: 'Violet, coral and blue blooms sliding past each other' },
  { id: 'prism',   label: 'Prism',   note: 'Edge splits into two hues across the cell' },
] as const

export type GlowId = (typeof GLOWS)[number]['id']

const readUrl = (): GlowId => {
  const v = new URLSearchParams(window.location.search).get('glow')
  return (GLOWS.find((g) => g.id === v)?.id ?? 'prism') as GlowId
}

export function useGlowVariant() {
  const [glow, setGlow] = useState<GlowId>(readUrl)

  useEffect(() => {
    const url = new URL(window.location.href)
    url.searchParams.set('glow', glow)
    // Some hosts (sandboxed frames) refuse URL changes; the switch still works without it
    try { window.history.replaceState(null, '', url) } catch { /* ignore */ }
  }, [glow])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const n = Number(e.key)
      if (n >= 1 && n <= GLOWS.length) setGlow(GLOWS[n - 1].id)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  return [glow, setGlow] as const
}

export function GlowLab({ glow, onChange }: { glow: GlowId; onChange: (g: GlowId) => void }) {
  const current = GLOWS.find((g) => g.id === glow)!
  return (
    <div className="glow-lab" role="radiogroup" aria-label="Glow variant">
      {GLOWS.map((g, i) => (
        <button
          key={g.id}
          type="button"
          role="radio"
          aria-checked={g.id === glow}
          className={g.id === glow ? 'on' : ''}
          onClick={() => onChange(g.id)}
          title={`${g.note} (${i + 1})`}
        >
          <span className="k">{i + 1}</span>
          {g.label}
        </button>
      ))}
      <span className="note">{current.note}</span>
    </div>
  )
}
