import { useEffect, useRef, useState } from 'react'
import { EMAIL, LINKEDIN } from '@/data/contact'
import Nick01 from '@/assets/intro/nick/nick-01.webp'
import './SitePanel.css'

type Which = 'about' | 'contact'

/**
 * About and Contact: a small panel in the site's grid style, opened from the
 * nav (or anything that sends 'site:panel'). A native <dialog>, so Escape,
 * focus and the backdrop come for free.
 */
export function SitePanel() {
  const ref = useRef<HTMLDialogElement>(null)
  const [which, setWhich] = useState<Which>('contact')
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    const open = (e: Event) => {
      setWhich(((e as CustomEvent).detail as Which) ?? 'contact')
      setCopied(false)
      const d = ref.current
      if (d && !d.open) d.showModal()
    }
    window.addEventListener('site:panel', open)
    return () => window.removeEventListener('site:panel', open)
  }, [])

  const close = () => ref.current?.close()
  const copy = async () => {
    try { await navigator.clipboard.writeText(EMAIL) } catch { /* the address is on screen to select */ }
    setCopied(true)
    window.setTimeout(() => setCopied(false), 1800)
  }

  return (
    <dialog
      ref={ref}
      className="site-panel"
      aria-labelledby="sp-title"
      // a click on the backdrop (the dialog itself, outside its box) closes it
      onClick={(e) => { if (e.target === e.currentTarget) close() }}
    >
      <div className="sp-box">
        <div className="sp-bar">
          <span id="sp-title" className="sp-label">{which === 'about' ? 'About' : 'Contact'}</span>
          <button type="button" className="sp-close" onClick={close}>
            <span>Close</span><span aria-hidden="true">✕</span>
          </button>
        </div>

        {which === 'contact' ? (
          <div className="sp-body sp-contact">
            <p className="sp-lede">Hiring, collaborating or just saying hi: email is best.</p>
            <a className="sp-email" href={`mailto:${EMAIL}`}>{EMAIL}</a>
            <div className="sp-actions">
              <button type="button" className="sp-btn" onClick={copy} aria-live="polite">
                {copied ? 'Copied ✓' : 'Copy email'}
              </button>
              <a className="sp-btn" href={`mailto:${EMAIL}`}>Open mail <span aria-hidden="true">↗</span></a>
              {LINKEDIN && (
                <a className="sp-btn" href={LINKEDIN} target="_blank" rel="noreferrer">LinkedIn <span aria-hidden="true">↗</span></a>
              )}
            </div>
            <p className="sp-note">Based in San Francisco · open to product design roles</p>
          </div>
        ) : (
          <div className="sp-body sp-about">
            <img className="sp-photo" src={Nick01} alt="Nick, holding his cat" />
            <div className="sp-about-text">
              <p>I&rsquo;m Nick, a product designer in San Francisco with 5+ years taking startup products from 0 to 1 across fintech, marketplaces and consumer mobile.</p>
              <p>I design in Figma and prototype in React and Swift. I was the sole designer at TANDA, and before that worked at Liftoff, Jetfuel and Cash App. Now I design and build under Gemini Moon Studios, for restaurants, DJs and my own experiments.</p>
              <p className="sp-note">UC Berkeley · Molecular and Cellular Biology, Certificate in Design Innovation</p>
              <button type="button" className="sp-btn" onClick={() => setWhich('contact')}>Get in touch <span aria-hidden="true">→</span></button>
            </div>
          </div>
        )}
      </div>
    </dialog>
  )
}

export default SitePanel
