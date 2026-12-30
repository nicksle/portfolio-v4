import type { ComponentType } from 'react'
import { MiseEightySix, MiseLineup, MiseSync } from './MiseTiles'
import { JavierSpreads } from './Spreads'
import { SafariAddress, SafariDeck, SafariDuo, SafariMise, SafariOverview, SafariPill, SafariResize, SafariTabs } from './SafariTiles'
import { PhoneLayers, PhoneMise, PhoneSwipe, PhoneSwitcher, PhoneTap, PhoneTrio, PhoneTurn, PhoneWall, PortraitSpreads } from './PhoneTiles'
import { PlateHardReset, PlateHomes, PlateParasol, PlateSummers, ShotHardReset, ShotHomes, ShotMise, ShotParasol, ShotSummers } from './RenderTiles'

const LineupTall = (p: { label: string }) => <MiseLineup {...p} tall />
const EightySixTall = (p: { label: string }) => <MiseEightySix {...p} tall />
const TapTall = (p: { label: string }) => <PhoneTap {...p} tall />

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
  'phone-swipe': PhoneSwipe,
  'phone-wall': PhoneWall,
  'phone-tap': PhoneTap,
  'phone-turn': PhoneTurn,
  'phone-layers': PhoneLayers,
  'phone-switcher': PhoneSwitcher,
  'phone-trio': PhoneTrio,
  'phone-mise': PhoneMise,
  // rendered sets
  'shot-summers': ShotSummers,
  'shot-homes': ShotHomes,
  'shot-hardreset': ShotHardReset,
  'shot-mise': ShotMise,
  'shot-parasol': ShotParasol,
  'plate-homes': PlateHomes,
  'plate-summers': PlateSummers,
  'plate-parasol': PlateParasol,
  'plate-hardreset': PlateHardReset,
  // 4:5, for the carousel on phones
  'tall-lineup': LineupTall,
  'tall-86': EightySixTall,
  'tall-spreads': PortraitSpreads,
  'tall-tap': TapTall,
} satisfies Record<string, ComponentType<{ label: string }>>

export type LiveName = keyof typeof LIVE
