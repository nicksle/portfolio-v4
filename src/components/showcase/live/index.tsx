import type { ComponentType } from 'react'
import { MiseEightySix, MiseLineup, MiseSync } from './MiseTiles'
import { JavierSpreads } from './Spreads'

/** Tiles drawn live in code, by the name showcase.ts uses for them */
export const LIVE = {
  'mise-lineup': MiseLineup,
  'mise-86': MiseEightySix,
  'mise-sync': MiseSync,
  'javier-spreads': JavierSpreads,
} satisfies Record<string, ComponentType<{ label: string }>>

export type LiveName = keyof typeof LIVE
