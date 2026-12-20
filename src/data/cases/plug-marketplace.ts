import shotPlug from '@/assets/showcase/plug.svg'

import type { CaseBlock, CaseLane, CaseStudyData } from '../cases'

/**
 * The Plug Marketplace (Liftoff). A chaptered deck: every chapter opens with
 * its skim line, so the skim lines alone tell the story; the gallery on top is
 * the chapter's one big visual; "Go deeper" panels hold the detail.
 *
 * The thread through it: Marketplace shipped first as an internal tool that
 * reps used to build campaigns for advertisers, then opened to advertisers
 * themselves. The two-lane journey map recurs: drawn in full in The problem,
 * marking each flow's step in the flow chapters, both lanes in Outcome.
 *
 * DRAFT: journey steps, the dashboard audit and the option write-ups are
 * a first pass to react to. Anything marked Placeholder, and every XX, waits
 * on Nick's real numbers, quotes and screens.
 */

const P = 'Placeholder:'

/* The two lanes. Steps here are a first pass: Nick to confirm */
const REP_LANE: CaseLane = {
  label: 'Before · through a rep',
  sub: 'Email, spreadsheets, the old dashboard',
  steps: [
    { title: 'Advertiser emails a brief', who: 'Advertiser' },
    { title: 'Rep hunts for creators', who: 'Rep' },
    { title: 'Shortlist goes back by email', who: 'Rep' },
    { title: 'Picks and rates go back and forth', who: 'Both' },
    { title: 'Rep sets up the campaign', who: 'Rep' },
    { title: 'Rep sends offers', who: 'Rep' },
    { title: 'Creators accept, or don’t', who: 'Creator' },
    { title: 'Results come back by email', who: 'Rep' },
  ],
}
const SELF_LANE: CaseLane = {
  label: 'After · in Marketplace',
  sub: 'Reps first, then advertisers directly',
  steps: [
    { title: 'Browse and search', who: 'Advertiser' },
    { title: 'Open a profile', who: 'Advertiser' },
    { title: 'Build the campaign', who: 'Advertiser' },
    { title: 'Send offers', who: 'Advertiser' },
    { title: 'Agree terms in the thread', who: 'Both' },
    { title: 'Track it live', who: 'Advertiser' },
  ],
}
/** the map with one step of the self-serve lane marked: a flow chapter's "you are here" */
const here = (focus: string): CaseBlock => ({ kind: 'journey', lanes: [SELF_LANE], focus })

export const PLUG_MARKETPLACE: CaseStudyData = {
  title: 'Taking creator campaigns out of a sales rep’s inbox and into a tool advertisers run themselves',
  meta: '2022–23 · Self-serve marketplace',
  summary:
    'The Plug connects brands with micro-influencers. Every campaign used to run through a person: a rep took the brief by email, found creators, set it all up and chased the offers. I designed Marketplace, the desktop tool that replaced that back-and-forth. It shipped first to our own reps, who built campaigns in it for advertisers, and then opened to advertisers to use themselves.',
  impact: [
    { figure: 'XX', label: 'Placeholder · Campaigns built in Marketplace' },
    { figure: '−XX%', label: 'Placeholder · Time to book a creator' },
    { figure: '2', label: 'Launches: reps first, then advertisers' },
  ],
  cover: shotPlug,
  chapters: [
    /* ---------------------------------------------------------------- 01 */
    {
      id: 'overview', name: 'Overview', meta: 'Context',
      lede: 'What The Plug is, and where Marketplace fits.',
      body: [],
      images: [
        { src: shotPlug, caption: 'The Plug Marketplace' },
        { caption: 'Placeholder · The two sides: creators on iOS, advertisers on desktop' },
      ],
      blocks: [
        { kind: 'skim', text: 'The Plug had two sides. Marketplace was the one advertisers would touch.' },
        {
          kind: 'text', body: [
            'The Plug is a platform that connects brands with micro-influencers: creators with small, loyal audiences who are cheaper to book and often more trusted than big names.',
            'Creators already had The Plug on their phones. On the advertiser side there was no product to speak of: campaigns were set up by our own reps, working from emails and an old campaign dashboard. Marketplace was the advertiser half, a desktop tool for finding creators, building campaigns and making deals.',
            'I was the product designer on Marketplace at Liftoff, working with product managers and engineers from first flows through launch.',
          ],
        },
        {
          kind: 'tiles', items: [
            { index: '01', title: 'Advertisers', label: 'Who pays', body: ['Brands and agencies looking for creators who fit their niche and budget.'] },
            { index: '02', title: 'Creators', label: 'Who posts', body: ['Micro-influencers with LinkedIn-style profiles: audience, rates and past brand work.'] },
            { index: '03', title: 'Reps', label: 'Who held it together', body: ['Our team, doing the matching, setup and chasing by hand. Marketplace’s first users.'] },
          ],
        },
      ],
    },

    /* ---------------------------------------------------------------- 02 */
    {
      id: 'problem', name: 'Problem', meta: 'Why',
      lede: 'Every campaign ran through a person.',
      body: [],
      images: [{ caption: 'Placeholder · An advertiser’s brief, as it arrived by email' }],
      blocks: [
        { kind: 'skim', text: 'Every campaign ran through a person, and people don’t scale.' },
        {
          kind: 'journey', label: 'How a campaign happened', lanes: [REP_LANE], lit: [0],
          note: 'Eight steps, most of them a rep doing something on the advertiser’s behalf, most of them over email.',
        },
        {
          kind: 'tiles', label: 'What that cost', items: [
            { index: '01', title: 'Slow', label: `${P} XX days`, body: [`${P} how long it took from brief to a live campaign.`] },
            { index: '02', title: 'Hard to scale', label: `${P} XX per rep`, body: [`${P} how many campaigns one rep could run at once, and what that capped.`] },
            { index: '03', title: 'Opaque', label: 'For advertisers', body: ['Advertisers couldn’t see the creators being considered or why, only the shortlist a rep sent back.'] },
          ],
        },
        {
          kind: 'details', summary: 'What reps were actually doing', blocks: [
            {
              kind: 'text', body: [
                `${P} a few sentences from what you saw: where reps looked for creators, how they kept track of rates and replies, where the dashboard helped and where it got in the way.`,
                `${P} a quote from a rep or an advertiser, if you have one.`,
              ],
            },
          ],
        },
      ],
    },

    /* ---------------------------------------------------------------- 03 */
    {
      id: 'strategy', name: 'The bet', meta: 'Reps first',
      lede: 'Ship it to reps first, then hand it to advertisers.',
      body: [],
      images: [{ caption: 'Placeholder · Two launches: the rep tool, then advertiser access' }],
      blocks: [
        { kind: 'skim', text: 'We built it for our reps first, then handed advertisers the keys.' },
        {
          kind: 'text', body: [
            'Rather than launch a self-serve product cold, Marketplace shipped first as an internal tool. Reps used it to build campaigns at an advertiser’s request, the same job they’d been doing by email, now in one place.',
            'That gave us daily users from day one, people who knew the work better than anyone and told us right away when a flow slowed them down. Once it held up for them, we opened it to advertisers, who could then do it themselves without going through a rep.',
          ],
        },
        {
          kind: 'columns', columns: [
            {
              label: 'Launch 1 · Reps', items: [
                { index: '01', title: 'An internal tool', label: 'Power users', body: ['Reps built campaigns in Marketplace for advertisers. They needed speed, density and shortcuts.'] },
              ],
            },
            {
              label: 'Launch 2 · Advertisers', items: [
                { index: '02', title: 'Self-serve', label: 'First-timers', body: ['Advertisers came in directly. They needed guidance, clear defaults and confidence before spending.'] },
              ],
            },
          ],
        },
        { kind: 'rule' },
        {
          kind: 'tiles', label: 'So the design had to hold three ideas', items: [
            { index: '01', title: 'Built for the expert, readable by a first-timer', label: 'One tool, two users', body: ['Dense where reps needed it, with the guidance an advertiser needs a step away rather than in the way.'] },
            { index: '02', title: 'Browse first, then narrow', label: 'Discovery', body: ['People arrive with a feel for the creator they want, not a search query.'] },
            { index: '03', title: 'The offer is the record', label: 'Deals', body: ['Terms live in one structured offer, not scattered through a conversation.'] },
          ],
        },
      ],
    },

    /* ---------------------------------------------------------------- 04 */
    {
      id: 'discovery', name: 'Discovery', meta: 'Search',
      lede: 'Browse for inspiration, then switch to a dense, filtered list.',
      body: [],
      images: [
        { caption: 'Placeholder · The browse page' },
        { caption: 'Placeholder · Results, filtered' },
        { caption: 'Placeholder · A creator profile' },
      ],
      blocks: [
        { kind: 'skim', text: 'Nobody arrives with a search query. They arrive with a vibe.' },
        here('Browse and search'),
        {
          kind: 'tiles', label: 'The key decision: how discovery should start', items: [
            { index: '01', title: 'Search first', label: 'Rejected', body: ['Fast for reps who knew what they wanted, but a blank box asks first-time advertisers a question they can’t answer yet.'] },
            { index: '02', title: 'A browsing feed', label: 'Rejected', body: ['Good for inspiration, but too loose to compare twenty creators on audience and rate.'] },
            { index: '03', title: 'Browse, then narrow', label: 'Chosen', body: ['A visual browse page to start, which switches to a dense filtered list as soon as you set criteria. Both users get what they came for.'] },
          ],
        },
        {
          kind: 'figure', label: 'The profile: judging fit in ten seconds', alt: 'Placeholder · annotated creator profile',
          body: [
            'A creator profile answers three questions in order: who follows them, what they cost, and who they’ve worked with. Everything else sits lower down.',
            `${P} the details of the layout, and what you cut.`,
          ],
        },
        {
          kind: 'details', summary: 'Filters, empty results and edge cases', blocks: [
            { kind: 'text', body: [`${P} which filters made the cut and why, what happens when a search returns nothing, and how saved lists worked.`] },
          ],
        },
      ],
    },

    /* ---------------------------------------------------------------- 05 */
    {
      id: 'campaigns', name: 'Campaigns', meta: 'Builder',
      lede: 'What we kept from the old dashboard, and what we rebuilt.',
      body: [],
      images: [
        { caption: 'Placeholder · The old campaign dashboard' },
        { caption: 'Placeholder · The new campaign builder' },
      ],
      blocks: [
        { kind: 'skim', text: 'Advertisers already built campaigns in an old dashboard. We kept what worked and rebuilt the rest.' },
        here('Build the campaign'),
        {
          kind: 'text', body: [
            'Before Marketplace, campaigns were set up in the Jetfuel Dashboard, a tool that hadn’t been touched in a while. Marketplace had to absorb it, so the first job was an audit: what people actually used and what was dead weight.',
          ],
        },
        {
          kind: 'columns', columns: [
            { label: 'Kept', items: [{ index: '01', title: `${P} what carried over`, label: 'Worked', body: [`${P} the parts reps relied on.`] }] },
            { label: 'Rethought', items: [{ index: '02', title: `${P} what changed`, label: 'Rebuilt', body: [`${P} what needed a new approach for advertisers.`] }] },
          ],
        },
        {
          kind: 'details', summary: 'Steps or one long page?', blocks: [
            { kind: 'text', body: [`${P} how the builder is laid out (steps vs. one page), what saves as a draft, and how reps and advertisers each move through it.`] },
          ],
        },
      ],
    },

    /* ---------------------------------------------------------------- 06 */
    {
      id: 'deals', name: 'Deals', meta: 'Offers',
      lede: 'The offer is a structured card inside the conversation.',
      body: [],
      images: [
        { caption: 'Placeholder · An offer card inside a thread' },
        { caption: 'Placeholder · Countering an offer' },
      ],
      blocks: [
        { kind: 'skim', text: 'Terms shouldn’t get lost in a chat. The offer is its own thing, inside the conversation.' },
        here('Agree terms in the thread'),
        {
          kind: 'journey', label: 'An offer’s life', lanes: [{
            label: 'Offer status', steps: [
              { title: 'Sent' }, { title: 'Countered' }, { title: 'Accepted' }, { title: 'Live' }, { title: 'Paid' },
            ],
          }],
        },
        {
          kind: 'text', body: [
            'Messages are where creators and advertisers talk; the offer card is where they agree. Every counter updates the card in place, so the current terms are always one glance away, never buried thirty messages up.',
            `${P} the details: what’s in an offer, who can change what, and what happens when it expires.`,
          ],
        },
      ],
    },

    /* ---------------------------------------------------------------- 07 */
    {
      id: 'system', name: 'System', meta: 'Tokens',
      lede: 'A lean system that kept four flows consistent.',
      body: [],
      images: [
        { caption: 'Placeholder · The core components' },
        { caption: 'Placeholder · The same components across all four flows' },
      ],
      blocks: [
        { kind: 'skim', text: 'About a dozen components, used everywhere, so four flows feel like one product.' },
        {
          kind: 'tiles', items: [
            { index: '01', title: 'Tokens', label: 'Primitive → semantic', body: [`${P} colour, type and spacing, and how they’re layered.`] },
            { index: '02', title: 'Core components', label: '~12', body: [`${P} the list: card, table row, filter chip, offer card…`] },
            { index: '03', title: 'Density', label: 'Reps and advertisers', body: [`${P} how the same parts flexed between dense rep views and friendlier advertiser ones.`] },
          ],
        },
      ],
    },

    /* ---------------------------------------------------------------- 08 */
    {
      id: 'outcome', name: 'Outcome', meta: 'Results',
      lede: 'Reps adopted it first, then advertisers stopped needing them.',
      body: [],
      images: [{ caption: 'Placeholder · Marketplace in use' }],
      blocks: [
        { kind: 'skim', text: 'Reps adopted it first. Then advertisers stopped needing a rep at all.' },
        {
          kind: 'journey', label: 'Before and after', lanes: [REP_LANE, SELF_LANE], lit: [1],
          note: 'The same job, in fewer steps, done by the person who wants the campaign.',
        },
        {
          kind: 'tiles', label: 'What changed', items: [
            { index: '01', title: 'For reps', label: 'Launch 1', body: [`${P} what changed for the team once campaigns lived in Marketplace.`] },
            { index: '02', title: 'For advertisers', label: 'Launch 2', body: ['Advertisers could find creators, build campaigns and make deals themselves, without going through a rep.'] },
            { index: '03', title: 'For the business', label: `${P} XX`, body: [`${P} the number that mattered most.`] },
          ],
        },
        {
          kind: 'text', label: 'Looking back', body: [
            `${P} what you’d do differently, and what you’d build next.`,
            'Marketplace was half of The Plug. The other half, the creator’s side on iOS, is its own story.',
          ],
        },
      ],
    },
  ],
}
