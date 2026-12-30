import type { ComponentType } from 'react'
import { MiseEightySix, MiseLineup, MiseSync } from './MiseTiles'
import { JavierSpreads } from './Spreads'
import { SafariAddress, SafariDeck, SafariDuo, SafariMise, SafariOverview, SafariPill, SafariResize, SafariTabs } from './SafariTiles'

/** Tiles drawn live in code, by the name showcase.ts uses for them */
export const LIVE = {
  'mise-lineup': MiseLineup,
  'mise-86': MiseEightySix,
  'mise-sync': MiseSync,
  'javier-spreads': JavierSpreads,
  'safari-tabs': SafariTabs,
  'safari-address': SafariAddress,
  'safari-resize': SafariResize,
  'safari-duo': SafariDuo,
  'safari-deck': SafariDeck,
  'safari-pill': SafariPill,
  'safari-mise': SafariMise,
  'safari-overview': SafariOverview,
} satisfies Record<string, ComponentType<{ label: string }>>

export type LiveName = keyof typeof LIVE
