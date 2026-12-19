import { LayeredLogo } from './LayeredLogo'
import Nick01 from '@/assets/intro/nick/nick-01.webp'
import Nick02 from '@/assets/intro/nick/nick-02.webp'
import Island from '@/assets/intro/macscreen/island.svg'
import Sun from '@/assets/intro/macscreen/sun.svg'
import './Intro1.css'

const GREETINGS = [
  'Hello World',
  '¡Hola Mundo!',
  'Xin chào thế giới!',
  'Bonjour le monde',
  'Hallo Welt',
] as const

export interface Intro1Props {
  /** Advance to the second panel. */
  onNext?: () => void
  /** Fires the first time the logo cell is hovered — starts the sequence. */
  onLogoHover?: () => void
}

export function Intro1({ onNext, onLogoHover }: Intro1Props) {
  return (
    <div className="intro1-section">
      {/* Row 1 */}
      <div
        className="grid-cell svg-cell"
        onMouseEnter={onLogoHover}
        onFocus={onLogoHover}
        tabIndex={0}
      >
        <LayeredLogo size="large" />
      </div>
      <div className="grid-cell text-r1">
        <span>nkle.design</span>
      </div>

      {/* Row 2 */}
      <div className="grid-cell text-r2">
        <span>Hello world!</span>
        <div className="carousel">
          <div className="carousel-content">
            {/* Doubled so the marquee loops seamlessly */}
            {[...GREETINGS, ...GREETINGS].map((greeting, i) => (
              <span key={`${greeting}-${i}`}>{greeting}</span>
            ))}
          </div>
        </div>
      </div>
      <div className="grid-cell blank-r2-c5" id="Circles">
        <div className="circle circle-tl" />
        <div className="circle circle-tr" />
        <div className="circle circle-bl" />
        <div className="circle circle-br" />
      </div>
      {/* Both photos are always there; CSS shows the second while the cell is
          hovered or lit, so touch screens get the swap too. */}
      <div className="grid-cell image-cell">
        <img src={Nick01} alt="Nick" className="nick-image" fetchPriority="high" />
        <img src={Nick02} alt="" aria-hidden="true" className="nick-image nick-image-alt" decoding="async" />
      </div>

      {/* Row 3 */}
      <div className="grid-cell blank-r3-c1">
        {Array.from({ length: 7 }, (_, i) => (
          <div key={i} className={`rectangle rect-${i}`} />
        ))}
      </div>
      <div className="grid-cell text-r3">
        <div className="text-r3-content">
          <span>
            My names Nick<span className="asterisk">*</span>
          </span>
          <span className="subtitle-text">*Nicholas Nhan-Vinh Le</span>
        </div>
      </div>

      {/* Row 4 */}
      <div className="grid-cell text-r4">
        <div className="text-r4-content">
          <div className="text-r4-main">
            <div className="text-prefix">
              <p>Welcome to my </p>
            </div>
            <div className="text-island-container">
              <span className="text-island">website</span>
              <span className="text-island">island</span>
            </div>
          </div>
          <p className="text-r4-subtitle">Hope you like it. You ain&rsquo;t leaving</p>
        </div>
      </div>
      <div className="grid-cell blank-r4-c7">
        <svg
          className="laptop-icon"
          width="116"
          height="122"
          viewBox="0 0 116 122"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          <defs>
            <clipPath id="intro1-screen-clip">
              <rect x="18" y="20" width="80" height="57" />
            </clipPath>
          </defs>
          <g clipPath="url(#intro1-screen-clip)">
            <rect className="laptop-screen" x="18" y="20" width="80" height="57" />
            <image className="laptop-screen-island" href={Island} x="22" y="39" width="72" height="31" />
            <image className="laptop-screen-sun" href={Sun} x="78" y="24" width="14" height="14" />
          </g>
          <path
            className="laptop-path"
            d="M116 108H108V122H8V108H0V0H116V108ZM12 118H104V108H12V118ZM4 104H112V4H4V104ZM102 94H61V90H102V94ZM102 81H14V16H102V81ZM18 77H98V20H18V77Z"
          />
        </svg>
      </div>
      <button
        type="button"
        className="grid-cell blank-r4-c8 clickable"
        onClick={onNext}
        aria-label="Next"
      >
        <span aria-hidden="true">&darr;</span>
      </button>
    </div>
  )
}

export default Intro1
