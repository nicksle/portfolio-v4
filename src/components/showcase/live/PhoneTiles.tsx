import type { CSSProperties, ReactNode } from 'react'
import { Stage } from './Stage'
import { useBeats } from './useBeats'
import homes from '@/assets/showcase/phone/homes.webp'
import homesIn from '@/assets/showcase/phone/homes-in.webp'
import homesOut from '@/assets/showcase/phone/homes-out.webp'
import homesAround from '@/assets/showcase/phone/homes-around.webp'
import homesWinter from '@/assets/showcase/phone/homes-winter.webp'
import hrBoot from '@/assets/showcase/phone/hr-boot.webp'
import hrLogo from '@/assets/showcase/phone/hr-logo.webp'
import hrDj from '@/assets/showcase/phone/hr-dj.webp'
import hrAbout from '@/assets/showcase/phone/hr-about.webp'
import summers from '@/assets/showcase/phone/summers.webp'
import summersPool from '@/assets/showcase/phone/summers-pool.webp'
import summersLand from '@/assets/showcase/phone/summers-land.webp'
import parasol from '@/assets/showcase/phone/parasol.webp'
import parasolDoors from '@/assets/showcase/phone/parasol-doors.webp'
import parasolRoom from '@/assets/showcase/phone/parasol-room.webp'
import layerPic from '@/assets/showcase/phone/l-pic.webp'
import layerText from '@/assets/showcase/phone/l-text.webp'
import layerWord from '@/assets/showcase/phone/l-word.webp'
import './phone.css'

type P = { label: string }
const img = (src: string) => <img src={src} alt="" decoding="async" />

/** An iPhone drawn on a 390 × 844 screen, scaled so it is `w` wide */
export function Phone({ w, x, y, className = '', children }: { w: number; x: number; y: number; className?: string; children: ReactNode }) {
  return (
    <div className={`ph ${className}`} style={{ left: x, top: y, '--k': w / 414 } as CSSProperties}>
      <div className="ph-body"><div className="ph-screen">{children}</div><i className="ph-island" /></div>
    </div>
  )
}

/** A fingertip. It replays each time `k` changes. */
const Finger = ({ k, kind, x, y }: { k: number; kind: 'swipe' | 'side' | 'tap'; x: number; y: number }) =>
  <i key={k} className={`ph-finger ph-${kind}`} style={{ left: x, top: y }} />

/* ---------- A. Swipe through the site ---------- */

const PAGES = [
  { src: homes, back: '#b4c8d6' }, { src: homesIn, back: '#9d371a' }, { src: homesOut, back: '#efd98a' },
  { src: homesAround, back: '#e9b9a4' }, { src: homesWinter, back: '#5e8fb5' },
]
const SWIPE = PAGES.map(() => 2300)
export const at = (i: number, beat: number, n: number) => (i === beat ? 'front' : i === (beat + n - 1) % n ? 'gone' : 'next')

export function PhoneSwipe({ label }: P) {
  const [ref, beat] = useBeats<HTMLDivElement>(SWIPE, 0)
  return (
    <Stage hostRef={ref} width={640} height={544} label={label} beat={beat} className="pa">
      <div className="ph-back" style={{ background: PAGES[beat].back }} />
      <Phone w={350} x={145} y={-46}>
        {PAGES.map((p, i) => <div key={p.src} className="pa-page" data-at={at(i, beat, PAGES.length)}>{img(p.src)}</div>)}
      </Phone>
      <Finger k={beat} kind="swipe" x={390} y={400} />
    </Stage>
  )
}

/* ---------- B. A wall of every screen ---------- */

const COLS = [
  [summers, hrAbout, homesIn], [homesOut, parasol, summersPool], [hrLogo, homesWinter, parasolDoors],
  [homesAround, summers, hrDj], [parasol, homes, hrBoot], [summersPool, homesIn, hrLogo],
]
const ONE = [60000] as const
export function PhoneWall({ label }: P) {
  const [ref, beat] = useBeats<HTMLDivElement>(ONE, 0)
  return (
    <Stage hostRef={ref} width={640} height={360} label={label} beat={beat} className="pb">
      <div className="pb-wall">
        {COLS.map((c, i) => <div key={i} className="pb-col">{[...c, ...c].map((s, j) => <div key={j}>{img(s)}</div>)}</div>)}
      </div>
    </Stage>
  )
}

/* ---------- C. Tap, and it boots ---------- */

/* the terminal · tap · logo · DJs */
const TAP = [2000, 500, 2600, 2000] as const
export function PhoneTap({ label, tall }: P & { tall?: boolean }) {
  const [ref, beat] = useBeats<HTMLDivElement>(TAP, 2)
  const page = beat < 2 ? 0 : beat - 1
  return (
    <Stage hostRef={ref} width={tall ? 400 : 640} height={tall ? 500 : 544} label={label} beat={beat} className={`pc${tall ? ' pc-tall' : ''}`}>
      <div className="pc-screen">
        {[hrBoot, hrLogo, hrDj].map((s, i) => <div key={s} data-on={i === page || undefined}>{img(s)}</div>)}
      </div>
      {beat === 1 && <Finger k={1} kind="tap" x={tall ? 150 : 270} y={tall ? 282 : 310} />}
    </Stage>
  )
}

/* ---------- D. Turn it sideways ---------- */

const TURN = [2300, 3000] as const
export function PhoneTurn({ label }: P) {
  const [ref, beat] = useBeats<HTMLDivElement>(TURN, 0)
  return (
    <Stage hostRef={ref} width={640} height={544} label={label} beat={beat} className="pd">
      <Phone w={256} x={192} y={2} className="pd-phone">
        <div className="pd-up">{img(summers)}</div>
        <div className="pd-side">{img(summersLand)}</div>
      </Phone>
    </Stage>
  )
}

/* ---------- E. Pulled apart into layers ---------- */

const APART = [1500, 4200] as const
export function PhoneLayers({ label }: P) {
  const [ref, beat] = useBeats<HTMLDivElement>(APART, 1)
  return (
    <Stage hostRef={ref} width={640} height={544} label={label} beat={beat} className="pe">
      <div className="pe-tilt" data-apart={beat === 1 || undefined}>
        <i className="pe-body" /><i className="pe-paper" />
        {[layerPic, layerText, layerWord].map((s, i) => <div key={s} className="pe-layer" style={{ '--n': i + 1 } as CSSProperties}>{img(s)}</div>)}
      </div>
    </Stage>
  )
}

/* ---------- F. The app switcher ---------- */

const APPS = [
  { name: 'SUMMERS', src: summers, back: '#ffe22e' }, { name: 'HOMES by Javier', src: homes, back: '#e9b9a4' },
  { name: 'Parasol', src: parasol, back: '#d9b872' }, { name: 'Hard Reset', src: hrLogo, back: '#ff2bd1' },
]
const SWITCH = APPS.map(() => 2200)
export function PhoneSwitcher({ label }: P) {
  const [ref, beat] = useBeats<HTMLDivElement>(SWITCH, 0)
  const n = APPS.length
  return (
    <Stage hostRef={ref} width={640} height={544} label={label} beat={beat} className="pf">
      <div className="ph-back" style={{ background: APPS[beat].back }} />
      {APPS.map((a, i) => (
        <div key={a.name} className="pf-card" data-pos={(i - beat + n) % n}><p>{a.name}</p><div>{img(a.src)}</div></div>
      ))}
      <Finger k={beat} kind="side" x={380} y={380} />
    </Stage>
  )
}

/* ---------- G. Three phones, one story ---------- */

export function PhoneTrio({ label }: P) {
  const [ref, beat] = useBeats<HTMLDivElement>([60000] as const, 0)
  return (
    <Stage hostRef={ref} width={640} height={360} label={label} beat={beat} className="pg">
      <Phone w={186} x={28} y={92} className="pg-a">{img(parasol)}</Phone>
      <Phone w={186} x={227} y={-96} className="pg-b">{img(parasolDoors)}</Phone>
      <Phone w={186} x={426} y={40} className="pg-a">{img(parasolRoom)}</Phone>
    </Stage>
  )
}

/* ---------- H. Mise on the floor: tonight, then the menu ---------- */

const ROSTER = [
  ['Rosa Flores', '7:00a – 3:00p'], ['Ana Garcia', '8:00a – 4:00p'], ['Pablo Ulloa', '8:30a – 4:00p'],
  ['Noor Haddad', '9:00a – 3:00p'], ['Joan Vidal', '12:00p – 8:00p'], ['Hector Pinto', '2:00p – 10:30p'], ['Julian Reyes', '3:00p – 11:00p'],
]
const MENU = [
  ['Brussels Sprouts', 'Tahina, pomegranate molasses, garlic', '$16'], ['Burrata', 'Seasonal fruit, basil, pistachio, olive oil', '$17'],
  ['Crispy Halloumi', 'Wildflower honey, aleppo chili, truffle oil', '$13'], ['French Fries', 'Parasol seasoning, garlic toum, herby dip', '$9'],
  ['Olive Medley', 'Mediterranean blend', '$7'], ['Rainbow Carrots', 'Walnut piperade, balsamic drizzle', '$15'], ['Stuffed Dates', 'Goat cheese, pistachio, honey', '$7'],
]
export function FloorApp({ menu, full }: { menu: boolean; full?: boolean }) {
  return (
    <div className={`pm-app${full ? ' pm-full' : ''}`} data-menu={menu || undefined}>
      <div className="pm-view">
        <h4>Saturday daytime</h4><p className="pm-sub">Updated 2 min ago</p>
        <div className="pm-out"><span>86’d tonight</span><strong>Mimosa Carafe</strong></div>
        <div className="pm-list">{ROSTER.map(([n, t]) => <p key={n}><b>{n}</b><em>{t}</em></p>)}</div>
      </div>
      <div className="pm-view">
        <div className="pm-dishes">{MENU.map(([n, d, p]) => <p key={n}><span><b>{n}</b>{d}</span><em>{p}</em></p>)}</div>
      </div>
      <div className="pm-nav"><i /><span>Tonight</span><span>Menu notes</span></div>
    </div>
  )
}

/* tonight · tap · the menu, scrolling · tap back */
const FLOOR = [2400, 450, 3600, 450] as const
export function PhoneMise({ label }: P) {
  const [ref, beat] = useBeats<HTMLDivElement>(FLOOR, 2)
  const menu = beat === 2 || beat === 3
  return (
    <Stage hostRef={ref} width={640} height={544} label={label} beat={beat} className="pm">
      <Phone w={350} x={145} y={-190}>
        <FloorApp menu={menu} />
      </Phone>
      {(beat === 1 || beat === 3) && <Finger k={beat} kind="tap" x={beat === 1 ? 402 : 240} y={466} />}
    </Stage>
  )
}

/* ---------- Portrait: SUMMERS and the spreads, cropped for a phone's own carousel ---------- */

const PORTRAIT = [homes, homesIn, homesOut, homesAround, homesWinter]
export function PortraitSpreads({ label }: P) {
  const [ref, beat] = useBeats<HTMLDivElement>(SWIPE, 0)
  return (
    <Stage hostRef={ref} width={400} height={500} label={label} beat={beat} className="pv">
      {PORTRAIT.map((s, i) => <div key={s} className="pa-page" data-at={at(i, beat, PORTRAIT.length)}>{img(s)}</div>)}
    </Stage>
  )
}
