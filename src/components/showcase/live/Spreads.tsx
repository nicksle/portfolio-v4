import { useBeats } from './useBeats'
import homes from '@/assets/showcase/javier/spread-homes.webp'
import inn from '@/assets/showcase/javier/spread-in.webp'
import out from '@/assets/showcase/javier/spread-out.webp'
import around from '@/assets/showcase/javier/spread-around.webp'
import winter from '@/assets/showcase/javier/spread-winter.webp'
import './live.css'

/** HOMES by Javier: the site's own spreads, each one drawn over the last */
const PAGES = [homes, inn, out, around, winter]
const HOLD = PAGES.map(() => 2600)

export function JavierSpreads({ label }: { label: string }) {
  const [ref, beat] = useBeats<HTMLDivElement>(HOLD, 0)
  const n = PAGES.length
  return (
    <div ref={ref} className="jv" role="img" aria-label={label}>
      {PAGES.map((src, i) => (
        <div key={src} className="jv-page" aria-hidden="true"
          data-at={i === beat ? 'front' : i === (beat + n - 1) % n ? 'under' : 'next'}>
          <img src={src} alt="" loading="lazy" decoding="async" />
        </div>
      ))}
    </div>
  )
}
