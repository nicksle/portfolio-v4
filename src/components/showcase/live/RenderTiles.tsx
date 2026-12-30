import type { ReactNode } from 'react'
import { Stage } from './Stage'
import { Safari } from './Safari'
import { FloorApp, at } from './PhoneTiles'
import { useBeats } from './useBeats'
import { InViewVideo } from '../../media/InViewVideo'
import corners from '@/assets/showcase/render/corners.json'
import summersShot from '@/assets/showcase/render/summers.webp'
import summersGlass from '@/assets/showcase/render/summers-glass.webp'
import homesShot from '@/assets/showcase/render/homes.webp'
import homesGlass from '@/assets/showcase/render/homes-glass.webp'
import hardresetShot from '@/assets/showcase/render/hardreset.webp'
import hardresetGlass from '@/assets/showcase/render/hardreset-glass.webp'
import miseShot from '@/assets/showcase/render/mise.webp'
import miseGlass from '@/assets/showcase/render/mise-glass.webp'
import parasolShot from '@/assets/showcase/render/parasol.webp'
import parasolGlass from '@/assets/showcase/render/parasol-glass.webp'
import plateHomes from '@/assets/showcase/render/plate-homes.webp'
import plateSummers from '@/assets/showcase/render/plate-summers.webp'
import plateParasol from '@/assets/showcase/render/plate-parasol.webp'
import plateHardreset from '@/assets/showcase/render/plate-hardreset.webp'
import summersPhone from '@/assets/showcase/summers/phone-page.mp4'
import summersPhonePoster from '@/assets/showcase/summers/phone-page-poster.webp'
import summersReveal from '@/assets/showcase/summers/reveal.mp4'
import summersRevealPoster from '@/assets/showcase/summers/reveal-poster.webp'
import homes from '@/assets/showcase/phone/homes.webp'
import homesIn from '@/assets/showcase/phone/homes-in.webp'
import homesOut from '@/assets/showcase/phone/homes-out.webp'
import homesAround from '@/assets/showcase/phone/homes-around.webp'
import parasol from '@/assets/showcase/phone/parasol.webp'
import parasolDoors from '@/assets/showcase/phone/parasol-doors.webp'
import parasolRoom from '@/assets/showcase/phone/parasol-room.webp'
import hrBoot from '@/assets/showcase/phone/hr-boot.webp'
import hrLogo from '@/assets/showcase/phone/hr-logo.webp'
import hrDj from '@/assets/showcase/phone/hr-dj.webp'
import homesPage from '@/assets/showcase/pages/homes.webp'
import homesInPage from '@/assets/showcase/pages/homes-in.webp'
import homesAroundPage from '@/assets/showcase/pages/homes-around.webp'
import parasolPage from '@/assets/showcase/pages/parasol.webp'
import hardresetPage from '@/assets/showcase/pages/hardreset.webp'
import hardresetBootPage from '@/assets/showcase/pages/hardreset-boot.webp'
import './render.css'

/**
 * Photographs of a phone, made in Blender (render/scene.py), with the page
 * still live. The page is a flat 390 × 844 element bent onto the rendered
 * screen by matrix3d; the glass's own reflections go back over the top.
 */

type P = { label: string }
type Pt = readonly number[]
const img = (src: string) => <img src={src} alt="" decoding="async" />

/** The matrix3d that puts a w × h box's corners (tl, tr, br, bl) on four points */
function bend(w: number, h: number, [a, b, c, d]: readonly Pt[]) {
  const dx1 = b[0] - c[0], dx2 = d[0] - c[0], sx = a[0] - b[0] + c[0] - d[0]
  const dy1 = b[1] - c[1], dy2 = d[1] - c[1], sy = a[1] - b[1] + c[1] - d[1]
  const det = dx1 * dy2 - dx2 * dy1
  const g = (sx * dy2 - dx2 * sy) / det, i = (dx1 * sy - sx * dy1) / det
  const m = [
    (b[0] - a[0] + g * b[0]) / w, (b[1] - a[1] + g * b[1]) / w, 0, g / w,
    (d[0] - a[0] + i * d[0]) / h, (d[1] - a[1] + i * d[1]) / h, 0, i / h,
    0, 0, 1, 0, a[0], a[1], 0, 1,
  ]
  return `matrix3d(${m.map((n) => n.toFixed(9)).join(',')})`
}

function Shot({ name, shot, glass, children }: { name: keyof typeof corners; shot: string; glass: string; children: ReactNode }) {
  const c = corners[name]
  return (
    <div className="rn-shot">
      <img className="rn-img" src={shot} alt="" decoding="async" />
      <div className="rn-screen" style={{ transform: bend(390, 844, c) }}>{children}<i className="rn-island" /><img className="rn-glass" src={glass} alt="" decoding="async" /></div>
    </div>
  )
}
/** `paper`: each page's own colour, for the strip above it that Safari keeps clear of the camera */
const Pages = ({ list, beat, paper }: { list: string[]; beat: number; paper?: string[] }) =>
  <>{list.map((s, i) => <div key={s} className={paper ? 'pa-page rn-clear' : 'pa-page'} style={paper && { background: paper[i] }} data-at={at(i, beat, list.length)}>{img(s)}</div>)}</>

const HOMES = [homes, homesIn, homesOut, homesAround]
const PARASOL = [parasolDoors, parasolRoom, parasol]
const FOUR = [2600, 2400, 2400, 2400] as const
const THREE = [2800, 2600, 2800] as const
const ONE = [60000] as const
const BOOT = [1900, 3400] as const
const FLOOR = [2800, 3600] as const
const tall = { width: 640, height: 544 }

export function ShotSummers({ label }: P) {
  const [ref, beat] = useBeats<HTMLDivElement>(ONE, 0)
  return <Stage hostRef={ref} {...tall} label={label} beat={beat} className="rn"><Shot name="summers" shot={summersShot} glass={summersGlass}><InViewVideo src={summersPhone} poster={summersPhonePoster} /></Shot></Stage>
}
export function ShotHomes({ label }: P) {
  const [ref, beat] = useBeats<HTMLDivElement>(FOUR, 0)
  return <Stage hostRef={ref} {...tall} label={label} beat={beat} className="rn"><Shot name="homes" shot={homesShot} glass={homesGlass}><Pages list={HOMES} beat={beat} paper={['#fcfcfa', '#efd98a', '#9d371a', '#b4c8d6']} /></Shot></Stage>
}
export function ShotHardReset({ label }: P) {
  const [ref, beat] = useBeats<HTMLDivElement>(THREE, 1)
  return (
    <Stage hostRef={ref} {...tall} label={label} beat={beat} className="rn">
      <Shot name="hardreset" shot={hardresetShot} glass={hardresetGlass}>
        {[hrBoot, hrLogo, hrDj].map((s, i) => <div key={s} className="rn-cut" data-on={i === beat || undefined}>{img(s)}</div>)}
      </Shot>
    </Stage>
  )
}
export function ShotMise({ label }: P) {
  const [ref, beat] = useBeats<HTMLDivElement>(FLOOR, 0)
  return <Stage hostRef={ref} {...tall} label={label} beat={beat} className="rn"><Shot name="mise" shot={miseShot} glass={miseGlass}><FloorApp full menu={beat === 1} /></Shot></Stage>
}
export function ShotParasol({ label }: P) {
  const [ref, beat] = useBeats<HTMLDivElement>(THREE, 0)
  return <Stage hostRef={ref} {...tall} label={label} beat={beat} className="rn"><Shot name="parasol" shot={parasolShot} glass={parasolGlass}><Pages list={PARASOL} beat={beat} /></Shot></Stage>
}

/* ---------- Safari windows on the same sets ---------- */

function Plate({ src }: { src: string }) { return <img className="rn-plate" src={src} alt="" decoding="async" /> }
const wide = { width: 640, height: 360 }

export function PlateHomes({ label }: P) {
  const [ref, beat] = useBeats<HTMLDivElement>(THREE, 0)
  return (
    <Stage hostRef={ref} {...wide} label={label} beat={beat} className="rn">
      <Plate src={plateHomes} />
      <Safari className="rn-win" title="HOMES by Javier" style={{ left: 86, top: 40, width: 468, height: 334 }}>
        <Pages list={[homesPage, homesInPage, homesAroundPage]} beat={beat} />
      </Safari>
    </Stage>
  )
}
export function PlateSummers({ label }: P) {
  const [ref, beat] = useBeats<HTMLDivElement>(ONE, 0)
  return (
    <Stage hostRef={ref} {...wide} label={label} beat={beat} className="rn">
      <Plate src={plateSummers} />
      <Safari className="rn-win" title="SUMMERS" style={{ left: 86, top: 34, width: 468, height: 292 }}><InViewVideo src={summersReveal} poster={summersRevealPoster} /></Safari>
    </Stage>
  )
}
export function PlateParasol({ label }: P) {
  const [ref, beat] = useBeats<HTMLDivElement>(ONE, 0)
  return (
    <Stage hostRef={ref} {...wide} label={label} beat={beat} className="rn">
      <Plate src={plateParasol} />
      <Safari dark className="rn-win" title="Parasol" style={{ left: 150, top: 56, width: 560, height: 392 }}>{img(parasolPage)}</Safari>
    </Stage>
  )
}
export function PlateHardReset({ label }: P) {
  const [ref, beat] = useBeats<HTMLDivElement>(BOOT, 1)
  return (
    <Stage hostRef={ref} {...wide} label={label} beat={beat} className="rn">
      <Plate src={plateHardreset} />
      <Safari dark className="rn-win" title="hardresetpresents.com" style={{ left: 100, top: 36, width: 440, height: 316 }}>
        {[hardresetBootPage, hardresetPage].map((s, i) => <div key={s} className="rn-cut" data-on={i === beat || undefined}>{img(s)}</div>)}
      </Safari>
    </Stage>
  )
}
