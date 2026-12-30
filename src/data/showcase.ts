// Real work only: captures of shipped sites, and Mise drawn live from the working app
import type { LiveName } from '@/components/showcase/live'
import summersStacked from '@/assets/showcase/summers/reveal-stacked.mp4'
import summersStackedPoster from '@/assets/showcase/summers/reveal-stacked-poster.webp'
import summersPoolSquare from '@/assets/showcase/summers/pool-square.webp'
import javierBy from '@/assets/showcase/javier/spread-by.webp'
import parasolOpen from '@/assets/showcase/parasol/open.mp4'
import parasolOpenPoster from '@/assets/showcase/parasol/open-poster.webp'
import parasolInstitution from '@/assets/showcase/parasol/institution.webp'
import hardresetBoot from '@/assets/showcase/hardreset/boot-to-logo.mp4'
import hardresetBootPoster from '@/assets/showcase/hardreset/boot-to-logo-poster.webp'
import hardresetDeck from '@/assets/showcase/hardreset/deck.webp'

/**
 * What the two showcase rows scroll through: only real work (no mockups).
 * Images or clips from src/assets/showcase/; set `kind: 'video'` for a
 * clip, or `live` for a scene drawn in code (components/showcase/live).
 * Keep clips few: each plays while it's on screen.
 *
 * Framing: no browser windows and no backdrops. The work fills the tile in
 * its own colours, cropped to the part that tells the story, and each tile
 * shows a different kind of thing from its neighbours.
 *
 * `color` is an "r g b" triplet: the colour the tile's glass lights up
 * with on hover. `shape` sets the tile's proportions in the row; tall
 * tiles are close to square.
 */
export interface ShowcaseItem {
  id: string
  title: string
  tag: string
  color: string
  shape: 'wide' | 'square' | 'tall' | 'portrait'
  src?: string
  kind?: 'image' | 'video'
  /** A scene drawn live instead of an image or clip */
  live?: LiveName
  /** A video's first frame, shown until it plays */
  poster?: string
  alt?: string
  /** Which part to keep when the tile crops it (object-position) */
  focus?: string
}

export const TOP_ROW: ShowcaseItem[] = [
  { id: 'mise',         title: 'Mise',            tag: 'Restaurant ops · 0→1',     color: '233 116 81',  shape: 'wide',   live: 'mise-lineup', alt: 'Mise: the line-up switching from the morning crew to the evening crew' },
  { id: 'summers-logo', title: 'SUMMERS',         tag: 'Animated logo',            color: '0 221 255',   shape: 'square', src: summersStacked, kind: 'video', poster: summersStackedPoster, focus: '50% 8%', alt: 'The SUMMERS logo animating in' },
  { id: 'mise-86',      title: 'Mise',            tag: '86 an item',               color: '29 78 216',   shape: 'wide',   live: 'mise-86', alt: 'Mise: a manager marks the Mimosa Carafe as 86’d' },
  { id: 'hardreset',    title: 'Hard Reset',      tag: 'Party site',               color: '255 80 120',  shape: 'wide',   src: hardresetBoot, kind: 'video', poster: hardresetBootPoster, alt: 'The Hard Reset site booting from a terminal into its glitching logo' },
  { id: 'parasol-room', title: 'Parasol',         tag: 'Restaurant site',          color: '214 196 150', shape: 'tall',   src: parasolInstitution, alt: 'Parasol: a Castro institution, revitalized' },
  { id: 'javier-by',    title: 'HOMES by Javier', tag: 'Realtor site',             color: '180 200 214', shape: 'tall',   src: javierBy, alt: 'HOMES by Javier: the (By) spread' },
]

export const BOTTOM_ROW: ShowcaseItem[] = [
  { id: 'parasol',      title: 'Parasol',         tag: 'Restaurant site',          color: '214 196 150', shape: 'wide',   src: parasolOpen, kind: 'video', poster: parasolOpenPoster, alt: 'A line-drawn parasol opening into the Parasol name' },
  { id: 'javier',       title: 'HOMES by Javier', tag: 'Realtor site',             color: '238 214 130', shape: 'wide',   live: 'javier-spreads', alt: 'HOMES by Javier: the spreads turning like magazine pages' },
  { id: 'summers-pool', title: 'SUMMERS',         tag: 'DJ site · the pool',       color: '255 244 95',  shape: 'square', src: summersPoolSquare, alt: 'The pool on the SUMMERS site' },
  { id: 'mise-sync',    title: 'Mise',            tag: 'Staff board · phone',      color: '243 199 139', shape: 'tall',   live: 'mise-sync', alt: 'Mise: an item 86’d at the desk appears on a server’s phone' },
  { id: 'hardreset-deck', title: 'Hard Reset',    tag: 'Party site · the flyers',  color: '255 80 120',  shape: 'tall',   src: hardresetDeck, alt: 'The Hard Reset site’s deck of party flyers' },
]
