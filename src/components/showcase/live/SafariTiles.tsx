import type { CSSProperties } from 'react'
import { Cursor, Stage } from './Stage'
import { PhoneSafari, Pill, Safari } from './Safari'
import { MiseLineup } from './MiseTiles'
import { useBeats } from './useBeats'
import { InViewVideo } from '../../media/InViewVideo'
import summers from '@/assets/showcase/pages/summers.webp'
import homes from '@/assets/showcase/pages/homes.webp'
import homesTablet from '@/assets/showcase/pages/homes-tablet.webp'
import homesPhone from '@/assets/showcase/pages/homes-phone.webp'
import parasol from '@/assets/showcase/pages/parasol.webp'
import hardreset from '@/assets/showcase/pages/hardreset.webp'
import hardresetBoot from '@/assets/showcase/pages/hardreset-boot.webp'
import summersReveal from '@/assets/showcase/summers/reveal.mp4'
import summersRevealPoster from '@/assets/showcase/summers/reveal-poster.webp'
import summersPhone from '@/assets/showcase/summers/phone-page.mp4'
import summersPhonePoster from '@/assets/showcase/summers/phone-page-poster.webp'
import parasolOpen from '@/assets/showcase/parasol/open.mp4'
import parasolOpenPoster from '@/assets/showcase/parasol/open-poster.webp'

type P = { label: string }

/** The four sites. `back` is the colour each one sits on. */
const SITES = [
  { name: 'SUMMERS', color: '#ffe22e', back: '#ffe22e', img: summers },
  { name: 'HOMES by Javier', color: '#9d371a', back: '#b4c8d6', img: homes },
  { name: 'Parasol', color: '#0b2a22', back: '#d9b872', img: parasol, dark: true },
  { name: 'Hard Reset', color: '#ff2bd1', back: '#ff2bd1', img: hardreset, dark: true },
]
const img = (src: string) => <img src={src} alt="" decoding="async" />

/* ---------- 1. One window, four tabs ---------- */

const TABS = [2600, 2600, 2600, 2600] as const
export function SafariTabs({ label }: P) {
  const [ref, beat] = useBeats<HTMLDivElement>(TABS, 0)
  return (
    <Stage hostRef={ref} width={640} height={360} label={label} beat={beat} className="st">
      <div className="st-back" style={{ background: SITES[beat].back }} />
      <Safari title={SITES[beat].name} tabs={SITES} active={beat} style={{ left: 40, top: 34, width: 560, height: 440 }}>
        {SITES.map((s, i) => <div key={s.name} className="sf-layer" data-on={i === beat || undefined}>{img(s.img)}</div>)}
      </Safari>
      {/* already on its way to the next tab by the time this one has been read */}
      <Cursor at={[40 + 70 + beat * 139, 86]} />
    </Stage>
  )
}

/* ---------- 2. The address, then the site ---------- */

/* empty · typing · loading · boot screen · logo */
const ADDRESS = [900, 1700, 700, 1500, 3400] as const
export function SafariAddress({ label }: P) {
  const [ref, beat] = useBeats<HTMLDivElement>(ADDRESS, 4)
  return (
    <Stage hostRef={ref} width={640} height={360} label={label} beat={beat} className="sa">
      <Safari dark u={1.75} typed={beat < 2} loading={beat === 2} title={<span className="sa-type">hardresetpresents.com</span>}
        style={{ left: 46, top: 40, width: 620, height: 462 }}>
        <div className="sf-layer" data-on={beat === 3 || undefined}>{img(hardresetBoot)}</div>
        <div className="sf-layer" data-on={beat === 4 || undefined}>{img(hardreset)}</div>
      </Safari>
    </Stage>
  )
}

/* ---------- 3. Drag the corner: desktop, tablet, phone ---------- */

const RESIZE = [2300, 2100, 2600, 1300] as const
const SIZES = [[560, 0], [350, 1], [214, 2], [214, 2]] as const
export function SafariResize({ label }: P) {
  const [ref, beat] = useBeats<HTMLDivElement>(RESIZE, 0)
  const [w, page] = SIZES[beat]
  return (
    <Stage hostRef={ref} width={640} height={360} label={label} beat={beat} className="sr">
      <Safari title={w > 300 ? 'HOMES by Javier' : 'HOMES'} className="sr-win" style={{ left: 34, top: 28, width: w, height: 304 }}>
        {[homes, homesTablet, homesPhone].map((s, i) => <div key={s} className="sf-layer" data-on={i === page || undefined}>{img(s)}</div>)}
      </Safari>
      <span className="sr-size" data-off={beat === 0 || undefined} style={{ translate: `${34 + w + 14}px 0` }}><b>{['Desktop', 'Tablet', 'Phone', 'Phone'][beat]}</b></span>
      <Cursor at={[34 + w - 7, 322]} down={beat === 3} />
    </Stage>
  )
}

/* ---------- 4. Desktop and phone, the same clip at once ---------- */

const STILL = [60000] as const
export function SafariDuo({ label }: P) {
  const [ref, beat] = useBeats<HTMLDivElement>(STILL, 0)
  return (
    <Stage hostRef={ref} width={640} height={544} label={label} beat={beat} className="sd">
      <Safari title="SUMMERS" u={1.2} style={{ left: 36, top: 52, width: 760, height: 380 }}>
        <InViewVideo src={summersReveal} poster={summersRevealPoster} />
      </Safari>
      <PhoneSafari title="SUMMERS" style={{ left: 366, top: 150 }}>
        <InViewVideo src={summersPhone} poster={summersPhonePoster} />
      </PhoneSafari>
    </Stage>
  )
}

/* ---------- 5. A deck of windows ---------- */

const DECK = [2300, 2300, 2300, 2300] as const
export function SafariDeck({ label }: P) {
  const [ref, beat] = useBeats<HTMLDivElement>(DECK, 0)
  return (
    <Stage hostRef={ref} width={640} height={544} label={label} beat={beat} className="sk">
      {SITES.map((s, i) => (
        <div key={s.name} className="sk-card" data-pos={(i - beat + 4) % 4}>
          <Safari title={s.name} dark={s.dark} style={{ inset: 0 }}>{img(s.img)}</Safari>
        </div>
      ))}
    </Stage>
  )
}

/* ---------- 6. Full bleed, with only the address ---------- */

export function SafariPill({ label }: P) {
  const [ref, beat] = useBeats<HTMLDivElement>(STILL, 0)
  return (
    <Stage hostRef={ref} width={640} height={360} label={label} beat={beat} className="sp">
      <InViewVideo src={parasolOpen} poster={parasolOpenPoster} />
      <Pill title="Parasol" />
    </Stage>
  )
}

/* ---------- 7. Mise, live inside the window ---------- */

export function SafariMise({ label }: P) {
  const [ref, beat] = useBeats<HTMLDivElement>(STILL, 0)
  return (
    <Stage hostRef={ref} width={640} height={360} label={label} beat={beat} className="sm">
      <Safari title="Mise — Line-up" u={1.15} style={{ left: 44, top: 38, width: 640, height: 407 }}>
        <MiseLineup label="" />
      </Safari>
    </Stage>
  )
}

/* ---------- 8. Tab overview, then into a site ---------- */

/* the grid · into one · back · into another */
const OVERVIEW = [1900, 2500, 1500, 2500] as const
export function SafariOverview({ label }: P) {
  const [ref, beat] = useBeats<HTMLDivElement>(OVERVIEW, 0)
  const open = beat === 1 ? 0 : beat === 3 ? 3 : -1
  const next = beat <= 1 ? 0 : 3
  const top = beat === 1 || beat === 2 ? 0 : 3   // the one opening, or still closing
  return (
    <Stage hostRef={ref} width={640} height={360} label={label} beat={beat} className="so">
      {SITES.map((s, i) => (
        <div key={s.name} className="so-tab" data-open={open === i || undefined} data-last={top === i || undefined}
          style={{ '--x': `${36 + (i % 2) * 292}px`, '--y': `${20 + Math.floor(i / 2) * 176}px` } as CSSProperties}>
          <p><i style={{ background: s.color }} />{s.name}</p>
          <div>{img(s.img)}</div>
        </div>
      ))}
      <Cursor at={next === 0 ? [190, 120] : [470, 290]} down={open >= 0} />
    </Stage>
  )
}
