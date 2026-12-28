import { useEffect, useState } from 'react'
import { IntroSequence } from './components/intro'
import { Showcase } from './components/showcase'
import { SiteFooter, UpNext } from '@/components/footer'
import { WORK } from '@/data/work'
import { WorkHistory } from './components/work'
import { CaseStudy } from './components/case'
import { SitePanel } from './components/panel/SitePanel'
import './styles/print.css'
import './styles/theme.css'

/**
 * V4: the intro grid, then the work page (the headline and the work
 * history), and from a project's View more, its case study page (a cover
 * and its chapters). The header (the intro's docked bar) stays throughout.
 */

type Look = 'print' | 'glass'

/** The site's look, while both are on the table (?look=). Print by default. */
function useLook() {
  const [look, setLook] = useState<Look>(() =>
    new URLSearchParams(window.location.search).get('look') === 'glass' ? 'glass' : 'print')
  useEffect(() => {
    document.documentElement.dataset.look = look
    const url = new URL(window.location.href)
    url.searchParams.set('look', look)
    try { window.history.replaceState(null, '', url) } catch { /* sandboxed hosts */ }
  }, [look])
  return [look, setLook] as const
}

/**
 * The scroll from the showcase down to the work history. One number,
 * --handoff, runs 0 → 1 between the moment the work history's top enters
 * the screen and the moment its frame pins under the header. The showcase
 * fades and shrinks on it; the work history frame grows to full size on
 * it (styles in Showcase.css and WorkHistory.css). Scrolling back reverses it.
 */
function useScrollHandoff(active: boolean, page: unknown) {
  useEffect(() => {
    if (!active) return
    const root = document.documentElement
    let raf = 0
    const update = () => {
      raf = 0
      const wh = document.querySelector<HTMLElement>('.work-history')
      const frame = wh?.querySelector<HTMLElement>('.wh-frame')
      if (!wh || !frame) return
      const pin = (parseFloat(getComputedStyle(frame).top) || 16) - 16   // where the section's top sits once pinned
      const top = wh.getBoundingClientRect().top
      const span = Math.max(1, window.innerHeight - pin)
      const t = Math.min(1, Math.max(0, (window.innerHeight - top) / span))
      root.style.setProperty('--handoff', t.toFixed(4))
    }
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update) }
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      root.style.removeProperty('--handoff')
    }
  }, [active, page])
}

type Press = 'lift' | 'deboss'

/** How a Print cell answers a hover, while both are on the table (?press=). Lift by default. */
function usePress() {
  const [press, setPress] = useState<Press>(() =>
    new URLSearchParams(window.location.search).get('press') === 'deboss' ? 'deboss' : 'lift')
  useEffect(() => {
    document.documentElement.dataset.press = press
    const url = new URL(window.location.href)
    url.searchParams.set('press', press)
    try { window.history.replaceState(null, '', url) } catch { /* sandboxed hosts */ }
  }, [press])
  return [press, setPress] as const
}


export default function App() {
  const [entered, setEntered] = useState(false)
  /* The case study that's open (entry, project), or the work page */
  const [study, setStudy] = useState<{ entry: number; project: number } | null>(null)
  /* The work history's open tab, kept while a case study is up */
  const [workTab, setWorkTab] = useState(0)
  const [backToWork, setBackToWork] = useState(false)
  /* Print is the look; ?look=glass still opens the Glass variant */
  const [look] = useLook()
  usePress()   // hover press: Lift (?press=deboss for the other)
  /* Which part of the site is up, for styles that differ */
  useEffect(() => {
    document.documentElement.dataset.page = !entered ? 'intro' : study ? 'case' : 'site'
    if (!study) document.title = 'Nick Le'
  }, [entered, study])
  useScrollHandoff(entered, study)

  /* View more: the work history has folded away; the case study opens at
     its cover, and the header slides back down */
  const openCase = (entry: number, project: number) => {
    setWorkTab(entry)
    window.scrollTo(0, 0)
    setStudy({ entry, project })
  }
  /* Back to the work page, at the work history, on the tab you left */
  const closeCase = () => {
    setStudy(null)
    setBackToWork(true)
  }
  useEffect(() => {
    if (!backToWork || study) return
    setBackToWork(false)
    requestAnimationFrame(() => {
      const wh = document.querySelector<HTMLElement>('.work-history')
      const frame = wh?.querySelector<HTMLElement>('.wh-frame')
      if (!wh || !frame) return
      const pin = parseFloat(getComputedStyle(frame).top) || 16
      window.scrollTo(0, wh.getBoundingClientRect().top + window.scrollY + 16 - pin)
    })
  }, [backToWork, study])

  return (
    <>
      {/* The intro stays mounted: after Work its bottom bar docks at the top as the header */}
      <IntroSequence
        onEnter={() => setEntered(true)}
        onBack={() => { setStudy(null); setEntered(false) }}
        onWork={() => {
          if (!study) return false
          setStudy(null)
          window.scrollTo(0, 0)
          return true
        }}
        inCase={!!study}
        onCaseBack={closeCase}
      />
      <SitePanel />
      {entered && !study && (
        <>
          <Showcase onBack={() => setEntered(false)} />
          <WorkHistory look={look} initialTab={workTab} onOpenCase={openCase} />
          <SiteFooter />
        </>
      )}
      {entered && study && (
        <>
          <CaseStudy key={`${study.entry}-${study.project}`} entry={study.entry} project={study.project} look={look} onBack={closeCase} />
          <UpNext current={WORK[study.entry].projects[study.project].id} onOpen={openCase} onAll={closeCase} />
          <SiteFooter />
        </>
      )}
    </>
  )
}
