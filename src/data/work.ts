/**
 * Work history: one entry per tab, newest first.
 *
 * Placeholder copy for now: roles, dates and summaries marked TODO are to
 * be written. Each entry's projects reuse the showcase's media so a project
 * lives in one place; `featured` marks the one that leads the entry.
 */
import shotMise from '@/assets/showcase/mise/still-lineup.webp'
import miseLineup from '@/assets/showcase/mise/lineup.mp4'
import miseLineupPoster from '@/assets/showcase/mise/lineup-poster.webp'
import mise86 from '@/assets/showcase/mise/eighty-six.mp4'
import mise86Poster from '@/assets/showcase/mise/eighty-six-poster.webp'
import miseMenus from '@/assets/showcase/mise/menus.mp4'
import miseMenusPoster from '@/assets/showcase/mise/menus-poster.webp'
import miseEvents from '@/assets/showcase/mise/events.mp4'
import miseEventsPoster from '@/assets/showcase/mise/events-poster.webp'
import miseStaff from '@/assets/showcase/mise/staff.mp4'
import miseStaffPoster from '@/assets/showcase/mise/staff-poster.webp'
import shotHiviz from '@/assets/showcase/hiviz.svg'
import shotSummers from '@/assets/showcase/summers.svg'
import shotDmn from '@/assets/showcase/dmn.svg'
import shotDepth from '@/assets/showcase/depth.svg'
import shotIching from '@/assets/showcase/iching.svg'
import shotTandaNux from '@/assets/showcase/tanda-nux.svg'
import shotTandaDs from '@/assets/showcase/tanda-ds.svg'
import shotPlug from '@/assets/showcase/plug.svg'
import shotJetfuel from '@/assets/showcase/jetfuel.svg'
import shotCashapp from '@/assets/showcase/cashapp.svg'

export interface WorkProject {
  id: string
  title: string
  tag: string
  media?: string
  featured?: boolean
  /** A line or two shown when the row is hovered in Featured work.
      When left out, a placeholder line shows */
  summary?: string
}

export interface WorkEntry {
  id: string
  company: string
  years: string
  role: string
  /** A sentence or two on the role: what you owned, what shipped.
      DUMMY COPY for now: drafted from what we know, to replace with your own words */
  description: string
  /** Key wins: two or three, each led by a figure.
      DUMMY: "XX" marks a number to fill in; replace the lines with your own */
  wins: { figure: string; text: string }[]
  /** "r g b": the tab's glow */
  color: string
  /** Images for the entry's carousel (the top of its content). When left
      out, the carousel shows the projects' images. A .mp4 src plays as a
      muted loop; `poster` is its first frame */
  gallery?: { src?: string; poster?: string; caption: string }[]
  projects: WorkProject[]
}

export const WORK: WorkEntry[] = [
  {
    id: 'gemini-moon',
    company: 'Gemini Moon Studios',
    years: 'TODO – now',
    role: 'Freelance design and build',
    description: 'Gemini Moon is the name I work under for independent projects. I design and build them end to end, from first sketches in Figma to shipped code in React and Swift, for restaurants, DJs and my own experiments.',
    wins: [
      { figure: '0→1', text: "Took Mise from first sketch to a working floor-management tool on Square's APIs" },
      { figure: 'XX', text: 'Independent projects designed and shipped end to end' },
      { figure: 'XX', text: 'Live visual sets run on hiViz at Hard Reset' },
    ],
    color: '163 102 255',
    gallery: [
      { src: miseLineup, poster: miseLineupPoster, caption: 'Mise · Line-up: the day on one screen' },
      { src: mise86, poster: mise86Poster, caption: "Mise · Specials, sell focus and 86'd items" },
      { src: miseMenus, poster: miseMenusPoster, caption: 'Mise · Menus synced from Square' },
      { src: miseEvents, poster: miseEventsPoster, caption: 'Mise · Private events pipeline' },
      { src: miseStaff, poster: miseStaffPoster, caption: 'Mise · Staff board on the phone' },
      { src: shotHiviz, caption: 'hiViz' },
      { src: shotSummers, caption: 'SUMMERS' },
      { src: shotDmn, caption: 'DMN TWINK' },
      { src: shotDepth, caption: 'Depth Charge' },
      { src: shotIching, caption: 'I Ching' },
    ],
    projects: [
      { id: 'mise', title: 'Mise', tag: 'Restaurant ops · 0→1', media: shotMise, featured: true },
      { id: 'hiviz', title: 'hiViz', tag: 'Live visuals for Hard Reset', media: shotHiviz },
      { id: 'summers', title: 'SUMMERS', tag: 'DJ identity', media: shotSummers },
      { id: 'dmn', title: 'DMN TWINK', tag: 'Wordmark reveal', media: shotDmn },
      { id: 'depth', title: 'Depth Charge', tag: '3D photo', media: shotDepth },
      { id: 'iching', title: 'I Ching', tag: 'iOS ritual app', media: shotIching },
    ],
  },
  {
    id: 'tanda',
    company: 'TANDA',
    years: '2023–24',
    role: 'Sole product designer',
    description: 'As the only designer at TANDA, a fintech savings app, I owned the product\'s design from research through release. I rebuilt the new user experience and set up a design system that took tokens from Figma Variables into SwiftUI.',
    wins: [
      { figure: '+XX%', text: 'New users finishing onboarding after the NUX redesign' },
      { figure: '1', text: 'Design system, tokens carried from Figma Variables into SwiftUI' },
      { figure: 'XX', text: "Screens moved onto the system's components" },
    ],
    color: '0 119 255',
    projects: [
      { id: 'tanda-nux', title: 'New user experience', tag: 'Fintech onboarding', media: shotTandaNux, featured: true },
      { id: 'tanda-ds', title: 'Design system', tag: 'Tokens to SwiftUI', media: shotTandaDs },
    ],
  },
  {
    id: 'liftoff',
    company: 'Liftoff Mobile',
    years: '2022–23',
    role: 'Product designer',
    description: 'At Liftoff I designed The Plug Marketplace, the desktop tool where brands find micro-influencers, build campaigns and make deals. It shipped first to our own reps, who built campaigns for advertisers, then opened to advertisers to run themselves.',
    wins: [
      { figure: '0→1', text: "Designed the Plug Marketplace's self-serve flows" },
      { figure: 'XX', text: 'Campaigns posted through the marketplace' },
      { figure: '−XX%', text: 'Time for an advertiser to book a creator' },
    ],
    color: '255 105 180',
    projects: [
      { id: 'plug', title: 'The Plug Marketplace', tag: 'Self-serve creator marketplace', media: shotPlug, featured: true },
      /* PLACEHOLDER case studies: titles drawn from the description; swap in the real ones */
      { id: 'liftoff-creators', title: 'Finding creators', tag: 'Placeholder · Search and profiles' },
      { id: 'liftoff-deals', title: 'Managing deals', tag: 'Placeholder · Offers to payout' },
    ],
  },
  {
    id: 'jetfuel',
    company: 'Jetfuel',
    years: '2020–22',
    role: 'Product designer',
    description: 'At Jetfuel I designed the advertiser dashboard, where brands set up campaigns and tracked how they performed. I worked closely with engineering to ship it in steady releases.',
    wins: [
      { figure: '0→1', text: 'Designed the advertiser dashboard' },
      { figure: 'XX', text: 'Releases shipped alongside engineering' },
      { figure: '+XX%', text: 'Advertisers checking campaign results weekly' },
    ],
    color: '255 196 0',
    projects: [
      { id: 'jetfuel', title: 'Advertiser dashboard', tag: 'Creator campaigns · 0→1', media: shotJetfuel, featured: true },
      /* PLACEHOLDER case studies: titles drawn from the description; swap in the real ones */
      { id: 'jetfuel-setup', title: 'Campaign setup', tag: 'Placeholder · Brief to launch' },
      { id: 'jetfuel-reporting', title: 'Performance reporting', tag: 'Placeholder · Results and insights' },
    ],
  },
  {
    id: 'cashapp',
    company: 'Cash App',
    years: '2019',
    role: 'Product design intern',
    description: 'A product design internship at Cash App, working with the design team on features for the app and learning how a large consumer product ships.',
    wins: [
      { figure: 'XX', text: 'Features worked on with the design team' },
      { figure: '1', text: 'Summer learning how a large consumer product ships' },
    ],
    color: '0 200 90',
    projects: [
      { id: 'cashapp', title: 'Internship', tag: 'Product design', media: shotCashapp, featured: true },
    ],
  },
]
