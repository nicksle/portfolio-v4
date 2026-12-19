// Dummy screenshots (drawn placeholders). Replace each with the real thing.
import miseLineup from '@/assets/showcase/mise/lineup.mp4'
import miseLineupPoster from '@/assets/showcase/mise/lineup-poster.webp'
import shotTandaNux from '@/assets/showcase/tanda-nux.svg'
import shotPlug from '@/assets/showcase/plug.svg'
import shotHiviz from '@/assets/showcase/hiviz.svg'
import shotCashapp from '@/assets/showcase/cashapp.svg'
import shotSummers from '@/assets/showcase/summers.svg'
import shotTandaDs from '@/assets/showcase/tanda-ds.svg'
import shotLiftoff from '@/assets/showcase/liftoff.svg'
import shotDmn from '@/assets/showcase/dmn.svg'
import shotJetfuel from '@/assets/showcase/jetfuel.svg'
import shotDepth from '@/assets/showcase/depth.svg'
import shotIching from '@/assets/showcase/iching.svg'
import shotHardreset from '@/assets/showcase/hardreset.svg'

/**
 * What the two showcase rows scroll through.
 *
 * Every entry is a placeholder until it has `src`: drop an image or a
 * video into src/assets/showcase/, import it here and set `src` (and
 * `kind: 'video'` for clips). Without `src`, the tile draws a colour
 * card with the title, so the rows always look finished.
 *
 * `color` is an "r g b" triplet: the placeholder's colour, and the colour
 * the tile's glass lights up with on hover.
 * `shape` sets the tile's proportions in the row.
 */
export interface ShowcaseItem {
  id: string
  title: string
  tag: string
  color: string
  shape: 'wide' | 'square' | 'tall'
  src?: string
  kind?: 'image' | 'video'
  /** A video's first frame, shown until it plays */
  poster?: string
  alt?: string
}

export const TOP_ROW: ShowcaseItem[] = [
  { id: 'mise',      title: 'Mise',            tag: 'Restaurant ops · 0→1',        color: '233 116 81',  shape: 'wide', src: miseLineup, kind: 'video', poster: miseLineupPoster, alt: 'Mise line-up screen' },
  { id: 'tanda-nux', title: 'TANDA',           tag: 'Fintech onboarding',          color: '0 119 255',   shape: 'tall', src: shotTandaNux },
  { id: 'plug',      title: 'Plug Marketplace', tag: 'Creator marketplace',        color: '255 105 180', shape: 'wide', src: shotPlug },
  { id: 'hiviz',     title: 'hiViz',           tag: 'Live visuals',                color: '64 224 190',  shape: 'square', src: shotHiviz },
  { id: 'cashapp',   title: 'Cash App',        tag: 'Product design',              color: '0 200 90',    shape: 'wide', src: shotCashapp },
  { id: 'summers',   title: 'SUMMERS',         tag: 'DJ identity',                 color: '255 150 60',  shape: 'tall', src: shotSummers },
]

export const BOTTOM_ROW: ShowcaseItem[] = [
  { id: 'tanda-ds',  title: 'TANDA',           tag: 'Design system',               color: '90 140 255',  shape: 'square', src: shotTandaDs },
  { id: 'liftoff',   title: 'Liftoff',         tag: 'Advertiser dashboard',        color: '163 102 255', shape: 'wide', src: shotLiftoff },
  { id: 'dmn',       title: 'DMN TWINK',       tag: 'Wordmark reveal',             color: '200 120 255', shape: 'tall', src: shotDmn },
  { id: 'jetfuel',   title: 'Jetfuel',         tag: 'Creator campaigns',           color: '255 196 0',   shape: 'wide', src: shotJetfuel },
  { id: 'depth',     title: 'Depth Charge',    tag: '3D photo',                    color: '80 200 255',  shape: 'square', src: shotDepth },
  { id: 'iching',    title: 'I Ching',         tag: 'iOS ritual app',              color: '236 214 150', shape: 'wide', src: shotIching },
  { id: 'hardreset', title: 'Hard Reset',      tag: 'Party identity',              color: '255 80 120',  shape: 'tall', src: shotHardreset },
]
