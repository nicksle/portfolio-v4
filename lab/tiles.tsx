/* Every showcase tile side by side, by round: npm run dev, then /lab/tiles.html */
import { createRoot } from 'react-dom/client'
import { BOTTOM_ROW, TOP_ROW } from '../src/data/showcase'
import type { ShowcaseItem } from '../src/data/showcase'
import { LIVE } from '../src/components/showcase/live'
import { InViewVideo } from '../src/components/media/InViewVideo'
import '../src/styles/tokens.css'
import '../src/styles/base.css'
import './tiles.css'

const ratio = { wide: '16 / 9', square: '16 / 11', tall: '4 / 3.4' }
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
const ROUND_1 = TOP_ROW.flatMap((x, i) => [x, BOTTOM_ROW[i]]).filter(Boolean)

function Board({ title, items }: { title: string; items: ShowcaseItem[] }) {
  return (
    <section>
      <h2>{title}</h2>
      <div className="board">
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
    <Board title="Round 2: in Safari" items={ROUND_2} />
    <Board title="Round 1: no browser" items={ROUND_1} />
  </main>,
)
