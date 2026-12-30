// Real work only, shown in rendered scenes: each site live on a phone or in Safari, on a set in its own colours
import type { LiveName } from '@/components/showcase/live'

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
  { id: 'r-summers',   title: 'SUMMERS',         tag: 'DJ site · phone',          color: '0 221 255',   shape: 'tall', live: 'shot-summers',   alt: 'The SUMMERS site on a phone lying on pool tile' },
  { id: 'r-mise',      title: 'Mise',            tag: 'Restaurant ops · phone',   color: '29 78 216',   shape: 'tall', live: 'shot-mise',      alt: 'Mise on a phone on the kitchen pass, between the tickets' },
  { id: 'r-parasol',   title: 'Parasol',         tag: 'Restaurant site · phone',  color: '214 196 150', shape: 'tall', live: 'shot-parasol',   alt: 'The Parasol site on a phone on linen, in the fringe’s shadow' },
  { id: 'r-homes',     title: 'HOMES by Javier', tag: 'Realtor site · phone',     color: '238 214 130', shape: 'tall', live: 'shot-homes',     alt: 'HOMES by Javier on a phone on sunlit plaster' },
  { id: 'r-hardreset', title: 'Hard Reset',      tag: 'Party site · phone',       color: '255 80 120',  shape: 'tall', live: 'shot-hardreset', alt: 'The Hard Reset site on a phone on a wet club floor' },
]

export const BOTTOM_ROW: ShowcaseItem[] = [
  { id: 'p-homes',     title: 'HOMES by Javier', tag: 'Realtor site',             color: '180 200 214', shape: 'wide', live: 'plate-homes',     alt: 'HOMES by Javier in a Safari window on plaster and window light' },
  { id: 'p-hardreset', title: 'Hard Reset',      tag: 'Party site',               color: '255 80 120',  shape: 'wide', live: 'plate-hardreset', alt: 'The Hard Reset site booting in a Safari window, under neon' },
  { id: 'p-summers',   title: 'SUMMERS',         tag: 'Animated logo',            color: '255 244 95',  shape: 'wide', live: 'plate-summers',   alt: 'The SUMMERS logo animating in a Safari window on pool tile' },
  { id: 'p-parasol',   title: 'Parasol',         tag: 'Restaurant site',          color: '214 196 150', shape: 'wide', live: 'plate-parasol',   alt: 'The Parasol site in a Safari window on linen' },
]
