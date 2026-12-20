import shotJetfuel from '@/assets/showcase/jetfuel.svg'

import type { CaseBlock, CaseLane, CaseStudyData } from '../cases'

/**
 * The Plug for creators (Jetfuel, iOS): Challenges and Direct Buys. Same deck
 * as the Marketplace study: each chapter opens with its skim line, one big
 * visual on top, "Go deeper" panels for the detail.
 *
 * The thread: creators could earn one way (pick a campaign from the list and
 * post it). We added two more, each built for a different kind of creator.
 * The three ways are drawn as three lanes in The bet; each feature chapter
 * then marks its own lane's steps.
 *
 * DRAFT: the step-by-step flows and the design decisions are a first pass
 * to react to. Placeholders and every XX wait on Nick's facts and screens.
 */

const P = 'Placeholder:'

/* The three ways to earn. Steps are a first pass: Nick to confirm */
const CAMPAIGNS: CaseLane = {
  label: 'Campaigns · before',
  sub: 'Creator picks from a list',
  steps: [
    { title: 'Browse campaigns', who: 'Creator' },
    { title: 'Pick one to promote', who: 'Creator' },
    { title: 'Post it', who: 'Creator' },
    { title: 'Get paid', who: 'Creator' },
  ],
}
const DIRECT: CaseLane = {
  label: 'Direct Buys · new',
  sub: 'A brand picks the creator',
  steps: [
    { title: 'A brand sends a request', who: 'Brand' },
    { title: 'Review the brief and fee', who: 'Creator' },
    { title: 'Accept', who: 'Creator' },
    { title: 'Make custom content', who: 'Creator' },
    { title: 'Brand approves', who: 'Brand' },
    { title: 'Get paid the commission', who: 'Creator' },
  ],
}
const CHALLENGES: CaseLane = {
  label: 'Challenges · new',
  sub: 'Open to everyone, paid on views',
  steps: [
    { title: 'Find a challenge', who: 'Creator' },
    { title: 'Join', who: 'Creator' },
    { title: 'Post your take', who: 'Creator' },
    { title: 'Views add up', who: 'Audience' },
    { title: 'Climb the leaderboard', who: 'Creator' },
    { title: 'Paid on views', who: 'Creator' },
  ],
}
const lane = (l: CaseLane, focus?: string): CaseBlock => ({ kind: 'journey', lanes: [l], focus })

export const PLUG_CREATORS: CaseStudyData = {
  title: 'Giving creators more ways to earn: Challenges and Direct Buys',
  meta: '2020–22 · Creator monetization · iOS',
  summary:
    'The Plug is the iOS app where micro-influencers find paid work from brands. Creators could earn one way: pick a campaign from a list and post it. I designed two new ones. Direct Buys let a brand commission one creator for custom, niche content. Challenges are open briefs anyone can join, paid out on views, so the best content wins.',
  impact: [
    { figure: '3', label: 'Ways to earn, up from one' },
    { figure: 'XX', label: 'Placeholder · Creators earning through the new features' },
    { figure: '+XX%', label: 'Placeholder · Creator earnings' },
  ],
  cover: shotJetfuel,
  chapters: [
    /* ---------------------------------------------------------------- 01 */
    {
      id: 'overview', name: 'Overview', meta: 'Context',
      lede: 'The Plug, from the creator’s side.',
      body: [],
      images: [
        { src: shotJetfuel, caption: 'The Plug for creators' },
        { caption: 'Placeholder · The app’s home: campaigns to pick from' },
      ],
      blocks: [
        { kind: 'skim', text: 'The Plug put brand deals in a creator’s pocket. But there was only one way to earn.' },
        {
          kind: 'text', body: [
            'The Plug connects brands with micro-influencers: creators with small, loyal audiences. On the creator side it’s an iOS app. Creators browse campaigns from brands, pick the ones that fit, post and get paid.',
            'That self-serve model worked, but it treated every creator the same and every brand the same. I was the product designer on the app at Jetfuel, and this project changed how creators could earn on it.',
          ],
        },
      ],
    },

    /* ---------------------------------------------------------------- 02 */
    {
      id: 'problem', name: 'Problem', meta: 'Why',
      lede: 'One way to earn didn’t fit every creator, or every brand.',
      body: [],
      images: [{ caption: 'Placeholder · The campaign list, before' }],
      blocks: [
        { kind: 'skim', text: 'One way to earn, for every creator and every brand. It fit nobody exactly.' },
        { kind: 'journey', label: 'How a creator earned', lanes: [CAMPAIGNS] },
        {
          kind: 'tiles', label: 'Where it fell short', items: [
            { index: '01', title: 'Niche creators blended in', label: 'Creators', body: ['A creator with a sharp niche looked the same in the list as everyone else. The thing that made them valuable never came through.'] },
            { index: '02', title: 'Brands couldn’t ask', label: 'Advertisers', body: ['A brand that wanted a specific creator, or something made just for them, had no way to say so.'] },
            { index: '03', title: 'New creators had no way in', label: `${P} confirm`, body: [`${P} whether smaller or newer creators struggled to get picked for campaigns, and what that did to retention.`] },
          ],
        },
        {
          kind: 'details', summary: 'What we heard from creators and brands', blocks: [
            { kind: 'text', body: [`${P} what creators and brands asked for, and anything you measured: how many creators earned in a month, how campaigns filled up.`] },
          ],
        },
      ],
    },

    /* ---------------------------------------------------------------- 03 */
    {
      id: 'bet', name: 'The bet', meta: '3 ways to earn',
      lede: 'Two new ways to earn, each for a different kind of creator.',
      body: [],
      images: [{ caption: 'Placeholder · The three ways to earn, side by side in the app' }],
      blocks: [
        { kind: 'skim', text: 'Instead of one way to earn, three: each fits a different creator and a different brand need.' },
        {
          kind: 'journey', label: 'Three ways to earn', lanes: [CAMPAIGNS, DIRECT, CHALLENGES],
          note: 'Campaigns stayed. Direct Buys start with the brand. Challenges start with an open brief and end with whoever made the best content.',
        },
        {
          kind: 'tiles', label: 'Who each one is for', items: [
            { index: '01', title: 'Campaigns', label: 'The everyday creator', body: ['Pick what fits, post, get paid. Steady and predictable.'] },
            { index: '02', title: 'Direct Buys', label: 'The niche creator', body: ['A brand wants you specifically, for content made just for them. A set commission.'] },
            { index: '03', title: 'Challenges', label: 'The rising creator', body: ['Anyone can join. Pay follows views, so a great post can beat a big following.'] },
          ],
        },
        {
          kind: 'details', summary: 'Three models, one app', blocks: [
            {
              kind: 'text', body: [
                'The three differ in who starts them, who can join and how money moves. The hard part was making each one feel distinct without turning the app into three apps.',
                `${P} how you handled it: labels, colours, where each one lives in navigation.`,
              ],
            },
          ],
        },
      ],
    },

    /* ---------------------------------------------------------------- 04 */
    {
      id: 'direct', name: 'Direct Buys', meta: 'Commissions',
      lede: 'When a brand wants you specifically.',
      body: [],
      images: [
        { caption: 'Placeholder · A Direct Buy request arrives' },
        { caption: 'Placeholder · Reviewing the brief and fee' },
        { caption: 'Placeholder · Submitting content for approval' },
      ],
      blocks: [
        { kind: 'skim', text: 'For the first time, the brand comes to you, and pays for something made just for them.' },
        lane(DIRECT, 'Review the brief and fee'),
        {
          kind: 'tiles', label: 'Decisions', items: [
            { index: '01', title: 'The request as one card', label: 'Clarity', body: ['Brief, fee and deadline together, so a creator can say yes or no without digging.'] },
            { index: '02', title: 'Saying no is fine', label: 'Trust', body: [`${P} how declining works, and why it mattered that it felt safe to say no.`] },
            { index: '03', title: 'Approval before payout', label: 'Brands', body: [`${P} how brands approve, ask for changes, and what happens if they don’t respond.`] },
          ],
        },
        {
          kind: 'details', summary: 'Revisions, deadlines and edge cases', blocks: [
            { kind: 'text', body: [`${P} rounds of revisions, missed deadlines, cancellations and disputes.`] },
          ],
        },
      ],
    },

    /* ---------------------------------------------------------------- 05 */
    {
      id: 'challenges', name: 'Challenges', meta: 'Paid on views',
      lede: 'An open brief, and the best content wins.',
      body: [],
      images: [
        { caption: 'Placeholder · Finding a challenge' },
        { caption: 'Placeholder · The leaderboard' },
        { caption: 'Placeholder · Earnings as views come in' },
      ],
      blocks: [
        { kind: 'skim', text: 'Anyone can enter. Payout follows views, so the best content wins, not the biggest following.' },
        lane(CHALLENGES, 'Climb the leaderboard'),
        {
          kind: 'tiles', label: 'Decisions', items: [
            { index: '01', title: 'Show money as it grows', label: 'Motivation', body: ['Earnings update as views come in, so the reward feels real while it’s happening, not weeks later.'] },
            { index: '02', title: 'A leaderboard that motivates', label: 'Competition', body: [`${P} how you showed rank without making everyone below the top ten feel they’d lost.`] },
            { index: '03', title: 'Clear rules up front', label: 'Fairness', body: [`${P} how views were counted, the payout rate, caps and when a challenge ends.`] },
          ],
        },
        {
          kind: 'details', summary: 'Counting views fairly', blocks: [
            { kind: 'text', body: [`${P} how views were verified, what stopped people gaming them, and how you explained it to creators.`] },
          ],
        },
      ],
    },

    /* ---------------------------------------------------------------- 06 */
    {
      id: 'app', name: 'In the app', meta: 'Home',
      lede: 'Three ways to earn, one place to see what you’ve made.',
      body: [],
      images: [
        { caption: 'Placeholder · Home, with all three ways to earn' },
        { caption: 'Placeholder · Earnings across all three' },
      ],
      blocks: [
        { kind: 'skim', text: 'Three ways to earn, but one home and one place to see what you’ve made.' },
        {
          kind: 'text', body: [
            `${P} how the home screen and navigation changed to hold three kinds of work, and how a creator sees everything they’re doing and earning in one place.`,
          ],
        },
      ],
    },

    /* ---------------------------------------------------------------- 07 */
    {
      id: 'outcome', name: 'Outcome', meta: 'Results',
      lede: 'What changed for creators and brands.',
      body: [],
      images: [{ caption: 'Placeholder · Challenges and Direct Buys in use' }],
      blocks: [
        { kind: 'skim', text: 'Creators got paid for what made them different, not just for showing up.' },
        {
          kind: 'tiles', label: 'What changed', items: [
            { index: '01', title: 'For creators', label: `${P} XX`, body: [`${P} earnings, new creators getting paid, retention.`] },
            { index: '02', title: 'For brands', label: `${P} XX`, body: [`${P} Direct Buys made, Challenges run.`] },
            { index: '03', title: 'For The Plug', label: `${P} XX`, body: [`${P} the number that mattered most.`] },
          ],
        },
        {
          kind: 'text', label: 'Looking back', body: [
            `${P} what you’d do differently.`,
            `${P} if Direct Buys led into the Marketplace’s offers on the advertiser side, say so here and link the two studies.`,
          ],
        },
      ],
    },
  ],
}
