/**
 * Work history: one entry per tab, newest first.
 *
 * Placeholder copy for now: roles, dates and summaries marked TODO are to
 * be written. Each entry's projects reuse the showcase's media so a project
 * lives in one place; `featured` marks the one that leads the entry.
 */
import type { LiveName } from '@/components/showcase/live'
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
import summersReveal from '@/assets/showcase/summers/reveal.mp4'
import summersRevealPoster from '@/assets/showcase/summers/reveal-poster.webp'
import summersRevealStacked from '@/assets/showcase/summers/reveal-stacked.mp4'
import summersRevealStackedPoster from '@/assets/showcase/summers/reveal-stacked-poster.webp'
import summersSite from '@/assets/showcase/summers/site.mp4'
import summersSitePoster from '@/assets/showcase/summers/site-poster.webp'
import summersPhone from '@/assets/showcase/summers/phone.mp4'
import summersPhonePoster from '@/assets/showcase/summers/phone-poster.webp'
import summersPool from '@/assets/showcase/summers/pool.webp'
import summersTile from '@/assets/showcase/summers/tile.webp'
import javierTour from '@/assets/showcase/javier/tour.mp4'
import javierTourPoster from '@/assets/showcase/javier/tour-poster.webp'
import javierPhone from '@/assets/showcase/javier/phone.mp4'
import javierPhonePoster from '@/assets/showcase/javier/phone-poster.webp'
import javierHomes from '@/assets/showcase/javier/still-0.webp'
import javierIn from '@/assets/showcase/javier/still-2.webp'
import javierWinter from '@/assets/showcase/javier/still-5.webp'
import parasolSite from '@/assets/showcase/parasol/site.mp4'
import parasolSitePoster from '@/assets/showcase/parasol/site-poster.webp'
import parasolBloom from '@/assets/showcase/parasol/bloom.mp4'
import parasolBloomPoster from '@/assets/showcase/parasol/bloom-poster.webp'
import parasolBloomStill from '@/assets/showcase/parasol/bloom-still.webp'
import parasolDoors from '@/assets/showcase/parasol/doors.webp'
import parasolMosaic from '@/assets/showcase/parasol/mosaic.webp'
import parasolPhone from '@/assets/showcase/parasol/phone.mp4'
import parasolPhonePoster from '@/assets/showcase/parasol/phone-poster.webp'
import hrSite from '@/assets/showcase/hardreset/site.mp4'
import hrHero from '@/assets/showcase/hardreset/hero.webp'
import hrBoot from '@/assets/showcase/hardreset/boot.webp'
import javierSpread from '@/assets/showcase/javier/spread-homes-tile.webp'
import javierWinterSpread from '@/assets/showcase/javier/spread-winter.webp'
import parasolTile from '@/assets/showcase/parasol/open-tile.webp'
import parasolTileClip from '@/assets/showcase/parasol/open-tile.mp4'
import parasolOpen from '@/assets/showcase/parasol/open.mp4'
import parasolOpenPoster from '@/assets/showcase/parasol/open-poster.webp'
import hrBootToLogo from '@/assets/showcase/hardreset/boot-to-logo.mp4'
import hrLogo from '@/assets/showcase/hardreset/boot-to-logo-poster.webp'
import hrParty from '@/assets/showcase/hardreset/party.webp'
import hrDjs from '@/assets/showcase/hardreset/djs.webp'
import hrAbout from '@/assets/showcase/hardreset/about.webp'
import hrPhone from '@/assets/showcase/hardreset/phone.mp4'
import hrPhonePoster from '@/assets/showcase/hardreset/phone-poster.webp'
import shotTandaNux from '@/assets/showcase/tanda-nux.svg'
import shotTandaDs from '@/assets/showcase/tanda-ds.svg'
import shotPlug from '@/assets/showcase/plug.svg'
import shotJetfuel from '@/assets/showcase/jetfuel.svg'
import shotCashapp from '@/assets/showcase/cashapp.svg'

export interface WorkProject {
  /** A scene drawn live (components/showcase/live) as the thumbnail, over `media` */
  live?: LiveName
  id: string
  title: string
  tag: string
  media?: string
  featured?: boolean
  /** A line or two shown when the row is hovered in Featured work.
      When left out, a placeholder line shows */
  summary?: string
  /** A clip to play in the thumbnail on hover. When left out, the first
      video in the Quick look plays; with none, the still drifts */
  preview?: string
  /** For work without a full case study: what the Quick look panel shows */
  quick?: QuickLook
}

/** A Quick look: a short read for work that doesn't get a case study.
    Media first, two or three sentences, the basics on one line. */
export interface QuickLook {
  /** role · year · tools, as one line */
  meta: string
  body: string[]
  media: { src?: string; poster?: string; caption: string }[]
  link?: { label: string; href: string }
}

export interface WorkEntry {
  id: string
  company: string
  years: string
  role: string
  /** A sentence or two on the role: what you owned, what shipped.
      DUMMY COPY for now: drafted from what we know, to replace with your own words */
  description: string
  /** Key achievements, from the resume: each led by a figure (or a short
      word where the line has no number) */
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
    years: '2026–now',
    role: 'Freelance design and build',
    description: 'Gemini Moon is the name I work under for independent projects. I design and build them end to end, from first sketches in Figma to shipped code in React and Swift, for restaurants, DJs and my own experiments.',
    wins: [
      { figure: '0→1', text: 'Designed and built Mise, a restaurant floor-management tool on Square’s APIs, from first sketch to working product' },
      { figure: 'Figma → code', text: 'Design and build independent projects end to end, from Figma to shipped code in React and Swift' },
      { figure: 'Brands', text: 'Created brand identities and animated wordmarks for DJs, plus live visual tools for events' },
    ],
    color: '163 102 255',
    gallery: [
      { src: miseLineup, poster: miseLineupPoster, caption: 'Mise · Line-up: the day on one screen' },
      { src: mise86, poster: mise86Poster, caption: "Mise · Specials, sell focus and 86'd items" },
      { src: miseMenus, poster: miseMenusPoster, caption: 'Mise · Menus synced from Square' },
      { src: miseEvents, poster: miseEventsPoster, caption: 'Mise · Private events pipeline' },
      { src: miseStaff, poster: miseStaffPoster, caption: 'Mise · Staff board on the phone' },
      { src: summersReveal, poster: summersRevealPoster, caption: 'SUMMERS · The animated logo' },
      { src: summersSite, poster: summersSitePoster, caption: 'SUMMERS · The site, from preloader to pool' },
      { src: javierTour, poster: javierTourPoster, caption: 'HOMES by Javier · The spreads' },
      { src: javierWinterSpread, caption: 'HOMES by Javier · This month in HOME' },
      { src: parasolOpen, poster: parasolOpenPoster, caption: 'Parasol · The parasol preloader' },
      { src: hrBootToLogo, poster: hrLogo, caption: 'Hard Reset · Boot to logo' },
    ],
    projects: [
      {
        id: 'mise', title: 'Mise', tag: 'Restaurant ops · 0→1', media: shotMise, live: 'mise-lineup', featured: true,
        summary: "A floor-management tool for restaurants, built on Square's team and labor APIs: the day's line-up, specials and 86s, menus, events and a staff board on the phone.",
        quick: {
          meta: 'Product design and build · 2026 · React, Cloudflare, Square APIs',
          body: [
            "Mise puts a restaurant's day on one screen: who's working, what's 86'd, what to push, and who's coming in. Managers run it from the studio; staff check the board on their phones.",
            'Placeholder: the full case study is on its way.',
          ],
          media: [
            { src: miseLineup, poster: miseLineupPoster, caption: 'Line-up: the day on one screen' },
            { src: mise86, poster: mise86Poster, caption: "Specials, sell focus and 86'd items" },
            { src: miseMenus, poster: miseMenusPoster, caption: 'Menus synced from Square' },
            { src: miseEvents, poster: miseEventsPoster, caption: 'Private events pipeline' },
            { src: miseStaff, poster: miseStaffPoster, caption: 'Staff board on the phone' },
          ],
        },
      },
      {
        id: 'summers', title: 'SUMMERS', tag: 'Brand and web · DJ identity', media: summersTile, preview: summersRevealStacked,
        quick: {
          meta: 'Brand and website · 2026 · Figma, SVG, HTML, WebGL, Web Audio',
          body: [
            'A brand and website for the DJ SUMMERS: chunky block letters in sun yellow on pool blue, with a flamingo in sunglasses rising out of the U.',
            'The logo is the site’s preloader. The flamingo hangs inside one yellow card and swings while the page loads, then pulls up as the card stretches into the letters and the lines draw in. He pops back out of the U in shades, nods along when a track plays, and swaps sunglasses when you click him.',
            'Under the logo, pixel pool water ripples. Scrolling zooms out to the pool itself, with floaties and a springboard on one side and upcoming gigs on the other, and a small sound player opens from the corner.',
          ],
          media: [
            { src: summersSite, poster: summersSitePoster, caption: 'The site, from preloader to pool' },
            { src: summersReveal, poster: summersRevealPoster, caption: 'The animated logo' },
            { src: summersRevealStacked, poster: summersRevealStackedPoster, caption: 'The stacked logo, for phones' },
            { src: summersPool, caption: 'The pool and upcoming gigs' },
            { src: summersPhone, poster: summersPhonePoster, caption: 'On a phone' },
          ],
        },
      },
      {
        id: 'javier', title: 'Homes by Javier', tag: 'Web · Realtor site', media: javierSpread,
        quick: {
          meta: 'Brand and web · 2026 · HTML, CSS, JavaScript',
          body: [
            'A website and brand for Javier Rodriguez, a San Francisco real estate agent, set like a magazine: one big word over a photograph per screen, from Homes and (By) to (In), (Out) and (Around).',
            'Photographs are dealt in like cards when it opens. Each spread covers one part of his work, from buying and selling to neighborhood guides and his monthly issue of HOME.',
          ],
          media: [
            { src: javierTour, poster: javierTourPoster, caption: 'Paging through the spreads' },
            { src: javierHomes, caption: 'Homes, the opening spread' },
            { src: javierIn, caption: '(In): buying' },
            { src: javierWinter, caption: 'This month in HOME' },
            { src: javierPhone, poster: javierPhonePoster, caption: 'On the phone' },
          ],
        },
      },
      {
        id: 'parasol-site', title: 'Parasol', tag: 'Web · Restaurant site', media: parasolTile, preview: parasolTileClip,
        quick: {
          meta: 'Web design and build · 2026 · React Router, Vite',
          body: [
            'A website for Parasol at Cafe Flore in the Castro. It opens with a line-drawn parasol that spins as it rises and settles while the name fades in, then dissolves into the hero.',
            'From there it pages through "Join us for" (daytime, happy hour and dinner) and a mosaic of the room. A study for the hero grows flowering vines around each letter of the name as you hover it.',
          ],
          media: [
            { src: parasolSite, poster: parasolSitePoster, caption: 'The parasol preloader, then the pages' },
            { src: parasolBloom, poster: parasolBloomPoster, caption: 'Bloom: vines grow where you hover' },
            { src: parasolBloomStill, caption: 'The name in full bloom' },
            { src: parasolDoors, caption: 'Join us for: daytime, happy hour, dinner' },
            { src: parasolMosaic, caption: 'A Castro institution, revitalized' },
            { src: parasolPhone, poster: parasolPhonePoster, caption: 'On the phone' },
          ],
        },
      },
      {
        id: 'hardreset-site', title: 'Hard Reset', tag: 'Web · Party collective site', media: hrLogo, preview: hrBootToLogo,
        quick: {
          meta: 'Web design and build · 2026 · React Router, TypeScript',
          body: [
            'The website for Hard Reset, a San Francisco electronic music collective. It boots like a terminal: press Enter or the Initialize button, and the logo glitches in over falling code.',
            'Below that, the parties as a deck of flyers, the resident DJs as trading cards, the manifesto and a sign-up for the drop list. Parties and DJs come from a small content file, and each gets its own page.',
          ],
          media: [
            { src: hrSite, poster: hrHero, caption: 'Boot, then the whole page' },
            { src: hrBoot, caption: 'The terminal boot' },
            { src: hrHero, caption: 'The logo over falling code' },
            { src: hrParty, caption: 'Join the Party: the flyers' },
            { src: hrDjs, caption: 'DJs on Deck' },
            { src: hrAbout, caption: 'The manifesto' },
            { src: hrPhone, poster: hrPhonePoster, caption: 'On the phone' },
          ],
        },
      },
    ],
  },
  {
    id: 'tanda',
    company: 'TANDA',
    years: '2023–25',
    role: 'Sole product designer',
    description: 'As the only designer at TANDA, a fintech savings app, I owned the product\'s design from research through release. I rebuilt the new user experience and set up a design system that took tokens from Figma Variables into SwiftUI.',
    wins: [
      { figure: '+50%', text: 'New user growth from an onboarding redesign led through research and iterative testing, which also cut churn 60%' },
      { figure: '+15%', text: 'Daily active users month over month after redesigning the core product experience' },
      { figure: '1', text: 'Design system, set up as sole designer: a component library, design tokens and documentation that streamlined handoff to engineering' },
      { figure: 'Roadmap', text: 'Defined the product roadmap with leadership and designed features for acquisition and engagement' },
    ],
    color: '0 119 255',
    projects: [
      { id: 'tanda-nux', title: 'New user experience', tag: 'Fintech onboarding', media: shotTandaNux, featured: true },
      {
        id: 'tanda-ds', title: 'Design system', tag: 'Tokens to SwiftUI', media: shotTandaDs,
        quick: {
          meta: 'Design system · 2023–24 · Figma Variables, Tokens Studio, SwiftUI',
          body: ["As TANDA's only designer, I built the design system: tokens, a component library and docs. Design and engineering worked from one source, which made handoff simpler."],
          media: [{ src: shotTandaDs, caption: 'TANDA design system' }],
        },
      },
      {
        id: 'tanda-circles', title: 'Circles', tag: 'Group savings',
        quick: {
          meta: 'Product design · 2023–24 · Figma',
          body: ["A group chips in the same amount each month, and members take turns getting the full pot. The design had to make that easy to follow and easy to trust."],
          media: [{ caption: 'Placeholder · Circles screens' }],
        },
      },
    ],
  },
  {
    id: 'liftoff',
    company: 'Liftoff Mobile',
    years: '2022–23',
    role: 'Senior product designer',
    description: 'At Liftoff I designed The Plug Marketplace, the desktop tool where brands find micro-influencers, build campaigns and make deals. It shipped first to our own reps, who built campaigns for advertisers, then opened to advertisers to run themselves.',
    wins: [
      { figure: '+40%', text: 'Successful campaign completions after leading end-to-end design of Plug Marketplace, which matches advertisers with influencers' },
      { figure: '+35%', text: 'Revenue over 6 months, helped by redesigned internal tools for managing advertiser spend and influencer submissions' },
      { figure: 'Rebrand', text: 'Rebranded Jetfuel to Liftoff Influence after the acquisition, with a unified design system and visual identity' },
      { figure: 'Research', text: 'Ran user research and concept testing for The Plug and planned its A/B tests' },
    ],
    color: '255 105 180',
    projects: [
      { id: 'plug', title: 'The Plug Marketplace', tag: 'Self-serve creator marketplace', media: shotPlug, featured: true },
      {
        id: 'liftoff-ds', title: 'Marketplace design system', tag: 'Tokens + ~12 components',
        quick: {
          meta: 'Design system · 2022–23 · Figma',
          body: ["A lean set of tokens and about a dozen components behind four flows. It had to be dense enough for reps and clear enough for advertisers."],
          media: [{ caption: 'Placeholder · Core components' }],
        },
      },
      {
        id: 'liftoff-reps', title: 'Tools for reps', tag: 'Internal tools',
        quick: {
          meta: 'Product design · 2022–23 · Figma',
          body: ["Marketplace shipped first as an internal tool, where reps built campaigns for advertisers. It worked well enough that advertisers later ran their own."],
          media: [{ caption: 'Placeholder · Rep tools' }],
        },
      },
    ],
  },
  {
    id: 'jetfuel',
    company: 'Jetfuel',
    years: '2020–22',
    role: 'Product designer',
    description: 'At Jetfuel I designed The Plug, the iOS app where creators find paid work from brands. My biggest project there added two new ways to earn: Direct Buys, where a brand commissions one creator for custom content, and Challenges, open briefs that pay out on views.',
    wins: [
      { figure: '+30%', text: 'Daily active users after leading design of profiles, messaging and connections for The Plug' },
      { figure: '+20%', text: 'Average earning potential for influencers, from research and design for new ways to earn' },
      { figure: 'Roadmap', text: 'Worked with the CEO to set a roadmap focused on retention and profitability' },
    ],
    color: '255 196 0',
    projects: [
      { id: 'jetfuel', title: 'Challenges and Direct Buys', tag: 'Creator monetization · iOS', media: shotJetfuel, featured: true },
      {
        id: 'jetfuel-onboarding', title: 'Creator onboarding', tag: 'iOS · Sign-up and profile',
        quick: {
          meta: 'Product design · 2020–22 · Figma',
          body: ["Getting creators from sign-up to a profile brands want to book, showing their niche and audience."],
          media: [{ caption: 'Placeholder · Onboarding screens' }],
        },
      },
      {
        id: 'jetfuel-earnings', title: 'Earnings', tag: 'iOS · Payouts',
        quick: {
          meta: 'Product design · 2020–22 · Figma',
          body: ["Campaigns, Direct Buys and Challenges each pay differently. This puts all three in one place, so creators can see what they've made."],
          media: [{ caption: 'Placeholder · Earnings screens' }],
        },
      },
    ],
  },
  {
    id: 'cashapp',
    company: 'Cash App',
    years: '2019',
    role: 'Product design intern',
    description: 'A product design internship at Cash App, working with the design team on features for the app and learning how a large consumer product ships.',
    wins: [
      { figure: '+15%', text: 'Boosts usage from a summer 2019 ice cream boost I shipped' },
      { figure: '2', text: 'Workstreams, Ecosystems and Boost, worked on with designers, engineers and PMs' },
    ],
    color: '0 200 90',
    projects: [
      {
        id: 'cashapp', title: 'Internship', tag: 'Product design', media: shotCashapp, featured: true,
        quick: {
          meta: 'Product design intern · 2019 · Figma',
          body: ['Placeholder: the summary you\'re writing for the Cash App internship.'],
          media: [{ src: shotCashapp, caption: 'Cash App' }],
        },
      },
    ],
  },
]
