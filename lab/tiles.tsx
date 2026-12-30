/* Every showcase tile side by side, for checking them: npm run dev, then /lab/tiles.html */
import { createRoot } from 'react-dom/client'
import { BOTTOM_ROW, TOP_ROW } from '../src/data/showcase'
import { LIVE } from '../src/components/showcase/live'
import { InViewVideo } from '../src/components/media/InViewVideo'
import '../src/styles/tokens.css'
import '../src/styles/base.css'
const ratio = { wide: '16 / 9', square: '16 / 11', tall: '4 / 3.4' }
const items = TOP_ROW.flatMap((t, i) => [t, BOTTOM_ROW[i]]).filter(Boolean)
createRoot(document.getElementById('root')!).render(
  <main style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 400px), 1fr))', gap: 24, padding: 24, minHeight: '100vh', boxSizing: 'border-box', background: '#dcd8ce', alignItems: 'start' }}>
    {items.map((t) => {
      const Live = t.live && LIVE[t.live]
      const fill = { position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' } as const
      return (
        <div key={t.id}><figure id={t.id} className="cell" style={{ position: 'relative', overflow: 'hidden', margin: 0, aspectRatio: ratio[t.shape], ['--focus' as string]: t.focus }}>
          {Live ? <Live label={t.alt ?? ''} /> : t.kind === 'video' ? <InViewVideo src={t.src!} poster={t.poster} /> : <img src={t.src} alt="" style={fill} />}
        </figure>
        <p style={{ margin: '8px 0 0', font: '14px/1.4 system-ui, sans-serif', color: '#17181c' }}><strong>{t.title}</strong> · {t.tag}</p></div>
      )
    })}
    <style>{'.cell video{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:var(--focus,50% 50%)}'}</style>
  </main>,
)
