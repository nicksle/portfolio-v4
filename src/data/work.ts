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
      {
        id: 'mise', title: 'Mise', tag: 'Restaurant ops · 0→1', media: shotMise, featured: true,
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
        id: 'hiviz', title: 'hiViz', tag: 'Motion · Live visuals', media: shotHiviz,
        quick: {
          meta: 'Design and build · 2026 · WebGL, React',
          body: ['A layer engine for live club visuals, built for Hard Reset and played from a laptop during sets.', 'Placeholder: a line on what makes it different and where it has played.'],
          media: [{ src: shotHiviz, caption: 'hiViz' }],
        },
      },
      {
        id: 'summers', title: 'SUMMERS', tag: 'Brand · DJ identity', media: shotSummers,
        quick: {
          meta: 'Brand identity · 2026 · Figma, After Effects',
          body: ['A logo and animated wordmark reveal for the DJ SUMMERS.', 'Placeholder: the idea behind the mark.'],
          media: [{ src: shotSummers, caption: 'SUMMERS' }],
        },
      },
      {
        id: 'dmn', title: 'DMN TWINK', tag: 'Brand · Wordmark reveal', media: shotDmn,
        quick: {
          meta: 'Brand identity · 2026 · Figma, After Effects',
          body: ['A wordmark and its animated reveal for the DJ DMN TWINK.', 'Placeholder: the idea behind the mark.'],
          media: [{ src: shotDmn, caption: 'DMN TWINK' }],
        },
      },
      {
        id: 'depth', title: 'Depth Charge', tag: 'Product · 3D photo', media: shotDepth,
        quick: {
          meta: 'Product design and build · 2026 · WebGL',
          body: ['Turns club photos into 3D-ish parallax images with motion, ready to post.', 'Placeholder: where it is now.'],
          media: [{ src: shotDepth, caption: 'Depth Charge' }],
        },
      },
      {
        id: 'iching', title: 'I Ching', tag: 'App · iOS ritual', media: shotIching,
        quick: {
          meta: 'Product design and build · 2026 · SwiftUI',
          body: ['An I Ching app built around the ritual of casting and keeping a journal of readings.', 'Placeholder: where it is now.'],
          media: [{ src: shotIching, caption: 'I Ching' }],
        },
      },
      {
        id: 'parasol-site', title: 'Parasol', tag: 'Web · Restaurant site',
        quick: {
          meta: 'Web design and build · 2026 · React',
          body: ['A website for Parasol at Cafe Flore in the Castro.', 'Placeholder: what it does and a link.'],
          media: [{ caption: 'Placeholder · Parasol site' }],
        },
      },
      {
        id: 'javier', title: 'Homes by Javier', tag: 'Web · Realtor site',
        quick: {
          meta: 'Brand and web · 2026 · React',
          body: ['A website and brand direction for Javier Rodriguez, a San Francisco real estate agent.', 'Placeholder: what it does and a link.'],
          media: [{ caption: 'Placeholder · Realtor site' }],
        },
      },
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
      {
        id: 'tanda-ds', title: 'Design system', tag: 'Tokens to SwiftUI', media: shotTandaDs,
        quick: {
          meta: 'Design system · 2023–24 · Figma Variables, Tokens Studio, SwiftUI',
          body: ['Tokens in three layers (primitive, semantic, component) set up as Figma Variables and carried into SwiftUI, so design and code shared one source.', 'Placeholder: what it made faster, and how many screens moved onto it.'],
          media: [{ src: shotTandaDs, caption: 'TANDA design system' }],
        },
      },
      {
        id: 'tanda-circles', title: 'Circles', tag: 'Group savings',
        quick: {
          meta: 'Product design · 2023–24 · Figma',
          body: ['Placeholder: the group savings circles, how members join, take a position and get paid out.'],
          media: [{ caption: 'Placeholder · Circles screens' }],
        },
      },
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
      {
        id: 'liftoff-ds', title: 'Marketplace design system', tag: 'Tokens + ~12 components',
        quick: {
          meta: 'Design system · 2022–23 · Figma',
          body: ['A lean system of tokens and about a dozen components that kept the four Marketplace flows consistent, and flexed between dense rep views and friendlier advertiser ones.', 'Placeholder: the component list.'],
          media: [{ caption: 'Placeholder · Core components' }],
        },
      },
      {
        id: 'liftoff-reps', title: 'Tools for reps', tag: 'Internal tools',
        quick: {
          meta: 'Product design · 2022–23 · Figma',
          body: ['Placeholder: the internal views reps used to build and track campaigns for advertisers before Marketplace opened up.'],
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
      { figure: '3', text: 'Ways to earn, up from one: campaigns, Direct Buys and Challenges' },
      { figure: 'XX', text: 'Placeholder · Creators earning through the new features' },
      { figure: '+XX%', text: 'Placeholder · Creator earnings or retention' },
    ],
    color: '255 196 0',
    projects: [
      { id: 'jetfuel', title: 'Challenges and Direct Buys', tag: 'Creator monetization · iOS', media: shotJetfuel, featured: true },
      {
        id: 'jetfuel-onboarding', title: 'Creator onboarding', tag: 'iOS · Sign-up and profile',
        quick: {
          meta: 'Product design · 2020–22 · Figma',
          body: ['Placeholder: how creators signed up, connected their socials and built a profile brands would book from.'],
          media: [{ caption: 'Placeholder · Onboarding screens' }],
        },
      },
      {
        id: 'jetfuel-earnings', title: 'Earnings', tag: 'iOS · Payouts',
        quick: {
          meta: 'Product design · 2020–22 · Figma',
          body: ['Placeholder: one place to see what a creator has earned across campaigns, Direct Buys and Challenges, and when it pays out.'],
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
      { figure: 'XX', text: 'Features worked on with the design team' },
      { figure: '1', text: 'Summer learning how a large consumer product ships' },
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
