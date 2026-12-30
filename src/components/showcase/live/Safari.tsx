import type { CSSProperties, ReactNode } from 'react'
import './safari.css'

const Icon = ({ d }: { d: string }) => (
  <svg viewBox="0 0 20 20" width="1em" height="1em" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d={d} /></svg>
)
const I = {
  side: 'M3 5.5A1.5 1.5 0 0 1 4.5 4h11A1.5 1.5 0 0 1 17 5.5v9a1.5 1.5 0 0 1-1.5 1.5h-11A1.5 1.5 0 0 1 3 14.5zM8 4v12',
  back: 'M12 4.5 6.5 10l5.5 5.5', fwd: 'M8 4.5 13.5 10 8 15.5',
  lock: 'M5.5 9.5h9v6.5h-9zM7.5 9.5V7a2.5 2.5 0 0 1 5 0v2.5',
  share: 'M10 12.5V3.5M7 6l3-3 3 3M6 9H4.5v8h11V9H14', plus: 'M10 4v12M4 10h12', tabs: 'M7 7h9v9H7zM4 13V4h9',
}

export interface SafariTab { name: string; color: string }

/**
 * A Safari window. It fills whatever box it's given (`style`), so a tile
 * can pin it to a corner and run it off the edges. `u` sizes the toolbar.
 */
export function Safari({ title, tabs, active = 0, dark, u = 1, typed, loading, className = '', style, children }: {
  title: ReactNode
  tabs?: SafariTab[]
  active?: number
  dark?: boolean
  u?: number
  /** The address field has the caret in it */
  typed?: boolean
  loading?: boolean
  className?: string
  style?: CSSProperties
  children: ReactNode
}) {
  return (
    <div className={`sf ${className}`} data-dark={dark || undefined} data-focus={typed || undefined} data-loading={loading || undefined}
      style={{ '--u': `${u}px`, ...style } as CSSProperties}>
      <div className="sf-bar">
        <span className="sf-lights"><i /><i /><i /></span>
        <span className="sf-ic"><Icon d={I.side} /></span>
        <span className="sf-ic"><Icon d={I.back} /></span>
        <span className="sf-ic sf-off"><Icon d={I.fwd} /></span>
        <span className="sf-url">{!typed && <Icon d={I.lock} />}<span>{title}</span><b /></span>
        <span className="sf-ic"><Icon d={I.share} /></span>
        <span className="sf-ic"><Icon d={I.plus} /></span>
        <span className="sf-ic"><Icon d={I.tabs} /></span>
      </div>
      {tabs && (
        <div className="sf-tabs">
          {tabs.map((t, i) => <span key={t.name} data-on={i === active || undefined}><i style={{ background: t.color }} />{t.name}</span>)}
        </div>
      )}
      <div className="sf-page">{children}</div>
    </div>
  )
}

/** Safari on an iPhone: the address sits in a glass pill at the bottom */
export function PhoneSafari({ title, style, children }: { title: string; style?: CSSProperties; children: ReactNode }) {
  return (
    <div className="sfp" style={style}>
      <div className="sfp-screen">
        {children}
        <i className="sfp-island" />
        <Pill title={title} />
      </div>
    </div>
  )
}

/** Just the address: the least a site needs to read as a site */
export function Pill({ title }: { title: string }) {
  return (
    <div className="sf-pill">
      <span className="sf-round"><Icon d={I.back} /></span>
      <span className="sf-pill-url"><Icon d={I.lock} />{title}</span>
      <span className="sf-round"><Icon d={I.tabs} /></span>
    </div>
  )
}
