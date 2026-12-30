import type { CSSProperties } from 'react'
import { Cursor, Stage } from './Stage'
import { useBeats } from './useBeats'
import '@fontsource-variable/atkinson-hyperlegible-next/wght.css'
import '@fontsource/atkinson-hyperlegible-mono/500.css'
import './live.css'

/**
 * Mise, drawn live from the working app: same people, shifts, copy and
 * interactions as the captures in assets/showcase/mise. Each tile shows one
 * moment instead of the whole window.
 */

/* ---------- 1. The line-up: AM to PM ---------- */

interface Shift { who: string; init: string; role: string; time: string; from: number; to: number; meal: number; dots: number[]; team: 'floor' | 'bar' | 'kitchen' }

const AM: Shift[] = [
  { who: 'Pablo Ulloa', init: 'PU', role: 'Patio · Opener', time: '8:30a–4p', from: 8.5, to: 16, meal: 10.5, dots: [11.75, 13.5], team: 'floor' },
  { who: 'Noor Haddad', init: 'NH', role: 'Main 1', time: '9a–3p', from: 9, to: 15, meal: 11, dots: [12.25], team: 'floor' },
  { who: 'Joan Vidal', init: 'JV', role: 'Supervisor', time: '12p–8p', from: 12, to: 20, meal: 14, dots: [15.25, 17.25], team: 'floor' },
  { who: 'Rosa Flores', init: 'RF', role: 'Kitchen', time: '7a–3p', from: 7, to: 15, meal: 9, dots: [10.25, 12.25], team: 'kitchen' },
  { who: 'Ana Garcia', init: 'AG', role: 'Kitchen', time: '8a–4p', from: 8, to: 16, meal: 10.5, dots: [9.75, 13.25], team: 'kitchen' },
]
const PM: Shift[] = [
  { who: 'Maya Ruiz', init: 'MR', role: 'Main 1', time: '4p–11p', from: 16, to: 23, meal: 18, dots: [17.25, 20.75], team: 'floor' },
  { who: 'Nico Lane', init: 'NL', role: 'Main 2', time: '5p–10:30p', from: 17, to: 22.5, meal: 19, dots: [20.25], team: 'floor' },
  { who: 'Lena Voss', init: 'LV', role: 'Bartender', time: '4p–11p', from: 16, to: 23, meal: 18, dots: [17.25, 20.75], team: 'bar' },
  { who: 'Julian Reyes', init: 'JR', role: 'Kitchen', time: '3p–11p', from: 15, to: 23, meal: 17, dots: [18.25, 20.25], team: 'kitchen' },
  { who: 'Marco Torres', init: 'MT', role: 'Kitchen', time: '3:30p–10p', from: 15.5, to: 22, meal: 17.5, dots: [19.75], team: 'kitchen' },
]
const LEFT = 30
const clock = (h: number) => `${((Math.floor(h) + 11) % 12) + 1}${h % 1 ? ':30' : ''}${h < 12 ? 'a' : 'p'}`

function Shifts({ rows, start, on, hour: HOUR }: { rows: Shift[]; start: number; on: boolean; hour: number }) {
  const x = (h: number) => LEFT + (h - start) * HOUR
  return (
    <div className="ml-half" data-on={on || undefined}>
      <div className="ml-hours">
        {Array.from({ length: 10 }, (_, i) => <span key={i} style={{ left: x(start + i) }}>{clock(start + i)}</span>)}
      </div>
      {rows.map((s, i) => (
        <div key={s.who} className={`ml-shift ml-t-${s.team}`}
          style={{ left: x(s.from), width: (s.to - s.from) * HOUR, top: 84 + i * 58, '--i': i } as CSSProperties}>
          <b>{s.init}</b><strong>{s.who}</strong><span>{s.role}</span><em>{s.time}</em>
          <i className="ml-rail" />
          {s.dots.map((d) => <i key={d} className="ml-dot" style={{ left: (d - s.from) * HOUR }} />)}
          <i className="ml-meal" style={{ left: (s.meal - s.from) * HOUR }}>{clock(s.meal)}</i>
        </div>
      ))}
    </div>
  )
}

/* hold AM · move to PM · press, hold PM · move to AM */
const LINEUP = [2600, 900, 4200, 900] as const

/** `tall`: a 4:5 version for the carousel on phones, with the hours closer together */
export function MiseLineup({ label, tall }: { label: string; tall?: boolean }) {
  const hour = tall ? 45 : 66
  const [ref, beat] = useBeats<HTMLDivElement>(LINEUP, 0)
  const pm = beat === 2 || beat === 3
  return (
    <Stage hostRef={ref} width={tall ? 400 : 640} height={tall ? 500 : 360} label={label} beat={beat} className={`ml${tall ? ' ml-tall' : ''}`}>
      <div className="ml-bar">
        <div><strong>Sat, Dec 19</strong><span>14 on · Sun looks short</span></div>
        <div className="ml-toggle" data-pm={pm || undefined}><i /><span>AM <u>6</u></span><span>PM <u>8</u></span></div>
      </div>
      <div className="ml-board">
        <div className="ml-now" data-on={!pm || undefined} style={{ left: LEFT + 4.37 * hour }}><b>11:22a</b></div>
        <Shifts rows={AM} start={7} on={!pm} hour={hour} />
        <Shifts rows={PM} start={15} on={pm} hour={hour} />
      </div>
      <Cursor at={tall
        ? (beat === 0 ? [330, 470] : beat === 3 ? [272, 50] : [348, 50])
        : (beat === 0 ? [470, 250] : beat === 3 ? [214, 50] : [292, 50])} down={beat === 2} />
    </Stage>
  )
}

/* ---------- The 86 card, shared by the next two ---------- */

function EightySixCard({ typed, open, out }: { typed: boolean; open: boolean; out: boolean }) {
  return (
    <div className="m8-card" data-out={out || undefined} data-typed={typed || undefined} data-open={open || undefined}>
      <div className="m8-head"><strong>86’d &amp; low{out ? ' · 1' : ''}</strong><span>live on staff phones</span></div>
      <div className="m8-new"><div><div className="m8-row"><p><strong>Mimosa Carafe</strong><span>86’d 11:23a</span></p><b className="m8-back">Back on</b></div></div></div>
      <div className="m8-row"><p><strong>Ridge ‘Monte Bello’</strong><span>Running low</span></p><em>2 left</em></div>
      <div className="m8-field"><span className="m8-hint">86 something: search the menu</span><span className="m8-type">mimosa</span></div>
      <div className="m8-menu"><strong>86 <mark>Mimosa</mark> Carafe</strong><span>Cocktails</span><em>$32</em></div>
    </div>
  )
}

/* ---------- 2. One card: something runs out ---------- */

/* rest · type · results · move to it · pressed, hold · move to Back on */
const EIGHTY_SIX = [1300, 1300, 700, 700, 3800, 800] as const

export function MiseEightySix({ label, tall }: { label: string; tall?: boolean }) {
  const [ref, beat] = useBeats<HTMLDivElement>(EIGHTY_SIX, 4)
  const out = beat >= 4
  return (
    <Stage hostRef={ref} width={tall ? 400 : 640} height={tall ? 500 : 360} label={label} beat={beat} className={`m8${tall ? ' m8-tall' : ''}`}>
      <div className="m8-big">
        <EightySixCard typed={beat >= 1 && beat <= 3} open={beat === 2 || beat === 3} out={out} />
        <Cursor at={tall
          ? (beat === 5 ? [330, 204] : beat >= 3 ? [200, 338] : beat === 0 ? [300, 440] : [220, 276])
          : (beat === 5 ? [472, 144] : beat >= 3 ? [300, 278] : beat === 0 ? [430, 316] : [330, 214])} down={beat === 4 || beat === 0} />
      </div>
    </Stage>
  )
}

/* ---------- 3. Desktop to phone: the floor hears about it ---------- */

const ROSTER = [
  ['Rosa Flores', '7:00a – 3:00p'], ['Ana Garcia', '8:00a – 4:00p'], ['Pablo Ulloa', '8:30a – 4:00p'],
  ['Noor Haddad', '9:00a – 3:00p'], ['Joan Vidal', '12:00p – 8:00p'], ['Hector Pinto', '2:00p – 10:30p'],
]

/* rest with results open · press · the phone gets it, hold · move to Back on */
const SYNC = [2000, 650, 4200, 800] as const

export function MiseSync({ label }: { label: string }) {
  const [ref, beat] = useBeats<HTMLDivElement>(SYNC, 2)
  const out = beat >= 1
  const told = beat >= 2
  return (
    <Stage hostRef={ref} width={640} height={544} label={label} beat={beat} className="ms">
      <div className="ms-desk"><EightySixCard typed={!out} open={!out} out={out} /></div>
      <div className="ms-phone" data-told={told || undefined}>
        <div className="ms-screen">
          <i className="ms-island" />
          <h4>Saturday daytime</h4>
          <p className="ms-updated"><span>Updated 2 min ago</span><span>Updated just now</span></p>
          <div className="ms-alert"><div><div className="ms-alert-in">
            <span>86’d tonight</span><strong>Mimosa Carafe</strong><em>Low: Ridge ‘Monte Bello’, 2 btl</em>
          </div></div></div>
          <div className="ms-roster">
            <p><strong>On today</strong><em>14</em></p>
            {ROSTER.map(([n, t]) => <p key={n}><span>{n}</span><em>{t}</em></p>)}
          </div>
        </div>
      </div>
      <Cursor at={beat === 3 ? [266, 224] : [150, 356]} down={beat === 1 || beat === 0} />
    </Stage>
  )
}
