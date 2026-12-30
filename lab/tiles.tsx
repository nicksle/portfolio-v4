/* Every showcase tile side by side, by round: npm run dev, then /lab/tiles.html */
import { createRoot } from 'react-dom/client'
import { BOTTOM_ROW, TOP_ROW } from '../src/data/showcase'
import type { ShowcaseItem } from '../src/data/showcase'
import { LIVE } from '../src/components/showcase/live'
import { InViewVideo } from '../src/components/media/InViewVideo'
import '../src/styles/tokens.css'
import '../src/styles/base.css'
import './tiles.css'
import parasolTile from '../src/assets/showcase/parasol/open-tile.mp4'
import parasolTilePoster from '../src/assets/showcase/parasol/open-tile.webp'
import summersPage from '../src/assets/showcase/summers/phone-page.mp4'
import summersPagePoster from '../src/assets/showcase/summers/phone-page-poster.webp'

const ratio = { wide: '16 / 9', square: '16 / 11', tall: '4 / 3.4', portrait: '4 / 5' }
const t = (id: string, live: ShowcaseItem['live'], title: string, tag: string, shape: ShowcaseItem['shape'] = 'wide'): ShowcaseItem =>
  ({ id, live, title, tag, shape, color: '0 0 0', alt: `${title}: ${tag}` })

const ROUND_2: ShowcaseItem[] = [
  t('tabs', 'safari-tabs', 'A. Tabs', 'one window, all four sites'),
  t('address', 'safari-address', 'B. Address', 'type it in, the site arrives'),
  t('resize', 'safari-resize', 'C. Resize', 'the page adapts as the window narrows'),
  t('overview', 'safari-overview', 'D. Tab overview', 'pick a site and it fills the tile'),
  t('pill', 'safari-pill', 'E. Pill', 'full bleed, only the address floats'),
  t('smise', 'safari-mise', 'F. Corner crop', 'Mise running inside the window'),
  t('duo', 'safari-duo', 'G. Desktop and phone', 'the same moment on both', 'tall'),
  t('deck', 'safari-deck', 'H. Deck', 'windows dropping away one by one', 'tall'),
]
const ROUND_4: ShowcaseItem[] = [
  t('r-summers', 'shot-summers', 'Q. Poolside', 'SUMMERS on pool tile, under water light', 'tall'),
  t('r-homes', 'shot-homes', 'R. Window light', 'HOMES by Javier on sunlit plaster', 'tall'),
  t('r-mise', 'shot-mise', 'S. On the pass', 'Mise on kitchen steel, between the tickets', 'tall'),
  t('r-hardreset', 'shot-hardreset', 'T. Neon', 'Hard Reset on a wet club floor', 'tall'),
  t('r-parasol', 'shot-parasol', 'U. Under the parasol', 'Parasol on linen, in the fringe’s shadow', 'tall'),
]
const SETS: ShowcaseItem[] = [
  t('p-homes', 'plate-homes', 'V. HOMES by Javier', 'plaster and window light'),
  t('p-summers', 'plate-summers', 'W. SUMMERS', 'pool tile'),
  t('p-parasol', 'plate-parasol', 'X. Parasol', 'linen and fringe shadow'),
  t('p-hardreset', 'plate-hardreset', 'Y. Hard Reset', 'neon on wet concrete'),
]
const ROUND_3: ShowcaseItem[] = [
  t('swipe', 'phone-swipe', 'I. Swipe', 'a thumb pages through HOMES by Javier', 'tall'),
  t('turn', 'phone-turn', 'J. Turn', 'the SUMMERS logo re-stacks when the phone rotates', 'tall'),
  t('layers', 'phone-layers', 'K. Layers', 'one screen pulled apart to show how it is built', 'tall'),
  t('tap', 'phone-tap', 'L. Tap', 'press Initialize and Hard Reset boots', 'tall'),
  t('pmise', 'phone-mise', 'M. Tabs on the floor', 'Mise: tonight, then the menu notes', 'tall'),
  t('switcher', 'phone-switcher', 'N. App switcher', 'flick between all four sites', 'tall'),
  t('wall', 'phone-wall', 'O. Wall', 'every screen, drifting'),
  t('trio', 'phone-trio', 'P. Trio', 'Parasol, cropped top and bottom'),
]
const PORTRAIT: ShowcaseItem[] = [
  t('t-lineup', 'tall-lineup', 'Mise', 'line-up', 'portrait'),
  t('t-spreads', 'tall-spreads', 'HOMES by Javier', 'spreads', 'portrait'),
  t('t-86', 'tall-86', 'Mise', '86 an item', 'portrait'),
  { id: 't-summers', title: 'SUMMERS', tag: 'preloader', shape: 'portrait', color: '0 0 0', src: summersPage, poster: summersPagePoster, kind: 'video' },
  t('t-tap', 'tall-tap', 'Hard Reset', 'boot', 'portrait'),
  { id: 't-parasol', title: 'Parasol', tag: 'preloader', shape: 'portrait', color: '0 0 0', src: parasolTile, poster: parasolTilePoster, kind: 'video' },
]
const ROUND_1 = TOP_ROW.flatMap((x, i) => [x, BOTTOM_ROW[i]]).filter(Boolean)

function Board({ title, items, narrow }: { title: string; items: ShowcaseItem[]; narrow?: boolean }) {
  return (
    <section>
      <h2>{title}</h2>
      <div className={narrow ? 'board narrow' : 'board'}>
        {items.map((x) => {
          const Live = x.live && LIVE[x.live]
          return (
            <div key={x.id}>
              <figure id={x.id} className="cell" style={{ aspectRatio: ratio[x.shape], ['--focus' as string]: x.focus }}>
                {Live ? <Live label={x.alt ?? ''} /> : x.kind === 'video' ? <InViewVideo src={x.src!} poster={x.poster} /> : <img src={x.src} alt={x.alt} />}
              </figure>
              <p><strong>{x.title}</strong><br />{x.tag}</p>
            </div>
          )
        })}
      </div>
    </section>
  )
}

createRoot(document.getElementById('root')!).render(
  <main>
    <Board title="Round 4: a real phone, on real sets" items={ROUND_4} />
    <Board title="Round 4: Safari on the same sets" items={SETS} />
    <Board title="Round 3: on a phone" items={ROUND_3} />
    <Board title="Round 3: portrait tiles, for people visiting on a phone" items={PORTRAIT} narrow />
    <Board title="Round 2: in Safari" items={ROUND_2} />
    <Board title="Round 1: no browser" items={ROUND_1} />
  </main>,
)
