// Dummy screenshots (drawn placeholders). Replace each with the real thing.
import miseLineup from '@/assets/showcase/mise/lineup.mp4'
import miseLineupPoster from '@/assets/showcase/mise/lineup-poster.webp'
import shotTandaNux from '@/assets/showcase/tanda-nux.svg'
import shotPlug from '@/assets/showcase/plug.svg'
import shotCashapp from '@/assets/showcase/cashapp.svg'
import shotTandaDs from '@/assets/showcase/tanda-ds.svg'
import shotLiftoff from '@/assets/showcase/liftoff.svg'
import shotJetfuel from '@/assets/showcase/jetfuel.svg'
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
import summersStacked from '@/assets/showcase/summers/reveal-stacked.mp4'
import summersStackedPoster from '@/assets/showcase/summers/reveal-stacked-poster.webp'
import summersPhoneHero from '@/assets/showcase/summers/phone-hero.webp'
import summersPoolSquare from '@/assets/showcase/summers/pool-square.webp'
import javierTour from '@/assets/showcase/javier/tour.mp4'
import javierTourPoster from '@/assets/showcase/javier/tour-poster.webp'
import javierPhone from '@/assets/showcase/javier/phone.mp4'
import javierPhonePoster from '@/assets/showcase/javier/phone-poster.webp'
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
  { id: 'summers-logo', title: 'SUMMERS',      tag: 'Animated logo',               color: '0 221 255',   shape: 'square', src: summersStacked, kind: 'video', poster: summersStackedPoster, alt: 'The SUMMERS logo animating in' },
  { id: 'cashapp',   title: 'Cash App',        tag: 'Product design',              color: '0 200 90',    shape: 'wide', src: shotCashapp },
  { id: 'summers',   title: 'SUMMERS',         tag: 'DJ site · phone',             color: '0 221 255',   shape: 'tall', src: summersPhoneHero, alt: 'The SUMMERS site on a phone' },
]

export const BOTTOM_ROW: ShowcaseItem[] = [
  { id: 'tanda-ds',  title: 'TANDA',           tag: 'Design system',               color: '90 140 255',  shape: 'square', src: shotTandaDs },
  { id: 'liftoff',   title: 'Liftoff',         tag: 'Advertiser dashboard',        color: '163 102 255', shape: 'wide', src: shotLiftoff },
  { id: 'javier-phone', title: 'HOMES by Javier', tag: 'Realtor site · phone',     color: '180 200 214', shape: 'tall', src: javierPhone, kind: 'video', poster: javierPhonePoster, alt: 'HOMES by Javier on a phone' },
  { id: 'jetfuel',   title: 'Jetfuel',         tag: 'Creator monetization',        color: '255 196 0',   shape: 'wide', src: shotJetfuel },
  { id: 'summers-pool', title: 'SUMMERS',      tag: 'DJ site · the pool',          color: '255 244 95',  shape: 'square', src: summersPoolSquare, alt: 'The pool on the SUMMERS site' },
  { id: 'javier',    title: 'HOMES by Javier', tag: 'Realtor site',                color: '238 214 130', shape: 'wide', src: javierTour, kind: 'video', poster: javierTourPoster, alt: 'Paging through HOMES by Javier' },
  { id: 'hardreset', title: 'Hard Reset',      tag: 'Party identity',              color: '255 80 120',  shape: 'tall', src: shotHardreset },
]
