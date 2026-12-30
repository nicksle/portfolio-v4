// Real work only: captures of shipped sites and the working Mise app
import miseLineup from '@/assets/showcase/mise/lineup.mp4'
import miseLineupPoster from '@/assets/showcase/mise/lineup-poster.webp'
import miseStaff from '@/assets/showcase/mise/staff-poster.webp'
import mise86 from '@/assets/showcase/mise/eighty-six-poster.webp'
import summersStacked from '@/assets/showcase/summers/reveal-stacked.mp4'
import summersStackedPoster from '@/assets/showcase/summers/reveal-stacked-poster.webp'
import summersPhoneHero from '@/assets/showcase/summers/phone-hero.webp'
import summersPoolSquare from '@/assets/showcase/summers/pool-square.webp'
import javierTour from '@/assets/showcase/javier/tour.mp4'
import javierTourPoster from '@/assets/showcase/javier/tour-poster.webp'
import javierPhone from '@/assets/showcase/javier/phone-poster.webp'
import parasolHero from '@/assets/showcase/parasol/hero.webp'
import parasolPhone from '@/assets/showcase/parasol/phone-poster.webp'
import parasolBloom from '@/assets/showcase/parasol/bloom-still.webp'
import hardresetHero from '@/assets/showcase/hardreset/hero.webp'
import hardresetPhone from '@/assets/showcase/hardreset/phone-poster.webp'
import hardresetParty from '@/assets/showcase/hardreset/party.webp'

/**
 * What the two showcase rows scroll through: only real work (no mockups).
 * Images or clips from src/assets/showcase/; set `kind: 'video'` for a
 * clip. Keep clips few: each plays while it's on screen.
 *
 * `color` is an "r g b" triplet: the colour the tile's glass lights up
 * with on hover. `shape` sets the tile's proportions in the row; tall
 * tiles take the phone captures (the phone sits in the middle).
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
  { id: 'mise',         title: 'Mise',            tag: 'Restaurant ops · 0→1',     color: '233 116 81',  shape: 'wide',   src: miseLineup, kind: 'video', poster: miseLineupPoster, alt: 'Mise line-up screen' },
  { id: 'parasol-phone', title: 'Parasol',        tag: 'Restaurant site · phone',  color: '214 196 150', shape: 'tall',   src: parasolPhone, alt: 'The Parasol site on a phone' },
  { id: 'summers-logo', title: 'SUMMERS',         tag: 'Animated logo',            color: '0 221 255',   shape: 'square', src: summersStacked, kind: 'video', poster: summersStackedPoster, alt: 'The SUMMERS logo animating in' },
  { id: 'hardreset',    title: 'Hard Reset',      tag: 'Party site',               color: '255 80 120',  shape: 'wide',   src: hardresetHero, alt: 'The Hard Reset site' },
  { id: 'mise-staff',   title: 'Mise',            tag: 'Staff board · phone',      color: '120 150 255', shape: 'tall',   src: miseStaff, alt: 'Mise staff board on a phone' },
  { id: 'javier',       title: 'HOMES by Javier', tag: 'Realtor site',             color: '238 214 130', shape: 'wide',   src: javierTour, kind: 'video', poster: javierTourPoster, alt: 'Paging through HOMES by Javier' },
  { id: 'summers',      title: 'SUMMERS',         tag: 'DJ site · phone',          color: '0 221 255',   shape: 'tall',   src: summersPhoneHero, alt: 'The SUMMERS site on a phone' },
]

export const BOTTOM_ROW: ShowcaseItem[] = [
  { id: 'parasol',      title: 'Parasol',         tag: 'Restaurant site',          color: '214 196 150', shape: 'wide',   src: parasolHero, alt: 'The Parasol site' },
  { id: 'summers-pool', title: 'SUMMERS',         tag: 'DJ site · the pool',       color: '255 244 95',  shape: 'square', src: summersPoolSquare, alt: 'The pool on the SUMMERS site' },
  { id: 'javier-phone', title: 'HOMES by Javier', tag: 'Realtor site · phone',     color: '180 200 214', shape: 'tall',   src: javierPhone, alt: 'HOMES by Javier on a phone' },
  { id: 'mise-86',      title: 'Mise',            tag: "Specials and 86'd items",  color: '233 116 81',  shape: 'wide',   src: mise86, alt: "Mise specials and 86'd items" },
  { id: 'hardreset-phone', title: 'Hard Reset',   tag: 'Party site · phone',       color: '255 80 120',  shape: 'tall',   src: hardresetPhone, alt: 'The Hard Reset site on a phone' },
  { id: 'parasol-bloom', title: 'Parasol',        tag: 'Bloom hover',              color: '214 196 150', shape: 'wide',   src: parasolBloom, alt: 'The Parasol bloom hover' },
  { id: 'hardreset-party', title: 'Hard Reset',   tag: 'Party flyer',              color: '255 80 120',  shape: 'wide',   src: hardresetParty, alt: 'A Hard Reset party on the site' },
]
