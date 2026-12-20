import type { WorkEntry, WorkProject } from './work'
import { TANDA_NUX } from './cases/tanda-nux'
import { PLUG_MARKETPLACE } from './cases/plug-marketplace'
import { PLUG_CREATORS } from './cases/plug-creators'

/**
 * Case studies. Every project's case study is laid out the same way: a
 * cover, then its chapters in the pinned frame. Until a project has its own
 * (see CASES below), it gets these PLACEHOLDER chapters, written around its
 * title so each page reads as its own.
 */
export interface CaseChapter {
  id: string
  /** the tab name and the chapter head's title */
  name: string
  /** top-right of the tab */
  meta: string
  /** the chapter's short summary, in the head's bordered box */
  lede: string
  /** the chapter's paragraphs */
  body: string[]
  /** the chapter's images: a carousel at the top of its content (none: no carousel) */
  images: { src?: string; caption: string }[]
  /** what follows the paragraphs: text, figures, tiles, goal columns, research studies */
  blocks?: CaseBlock[]
}

/** A bordered box in the index motif: index · label on top, a title, then its text */
export interface CaseTile {
  index: string
  title: string
  label: string
  body: string[]
}

/** One thing a research method looked at: its screens, with numbered notes */
export interface CaseStudyItem {
  title: string
  images: { src: string; alt: string }[]
  notes?: { title: string; body: string }[]
}

export type CaseBlock =
  /** a labelled run of paragraphs */
  | { kind: 'text'; label?: string; body: string[] }
  /** paragraphs beside a figure */
  | { kind: 'figure'; label?: string; body: string[]; src?: string; alt: string }
  /** tiles in a row of three */
  | { kind: 'tiles'; label?: string; items: CaseTile[] }
  /** labelled columns of tiles, side by side (business goals / user goals) */
  | { kind: 'columns'; columns: { label: string; items: CaseTile[] }[] }
  /** a research method: what it was, then the things it looked at, one at a time */
  | { kind: 'study'; index: string; method: string; title: string; body: string; bullets?: string[]; items?: CaseStudyItem[] }
  /** a rule across the content */
  | { kind: 'rule' }
  /** the chapter's skim line: one bold sentence that carries the story on its own */
  | { kind: 'skim'; text: string }
  /** a journey map: lanes of steps. `lit` lanes are inked, the rest faded;
      `focus` marks one step (by title) as where this chapter sits */
  | { kind: 'journey'; label?: string; lanes: CaseLane[]; lit?: number[]; focus?: string; note?: string }
  /** the "go deeper" layer: closed by default, opens to more blocks */
  | { kind: 'details'; summary: string; blocks: CaseBlock[] }

/** One lane of a journey map: a name, then its steps in order */
export interface CaseLane {
  label: string
  /** a short line under the lane name (who's doing the work) */
  sub?: string
  steps: { title: string; who?: string }[]
}

export interface CaseStudyData {
  /** the cover's title, when it isn't the project's */
  title?: string
  /** the cover's index row, after "Case study · company" (default: the entry's years) */
  meta?: string
  /** the cover's line under the title */
  summary: string
  /** the cover's impact figures */
  impact?: { figure: string; label: string }[]
  /** the cover's image */
  cover?: string
  chapters: CaseChapter[]
}

/** Real case studies, by project id, as they're written */
export const CASES: Record<string, CaseStudyData> = {
  'tanda-nux': TANDA_NUX,
  plug: PLUG_MARKETPLACE,
  jetfuel: PLUG_CREATORS,
}

const P = 'Placeholder:'

export function caseStudyFor(entry: WorkEntry, project: WorkProject): CaseStudyData {
  const own = CASES[project.id]
  if (own) return own
  const t = project.title
  return {
    summary: project.summary ?? `${P} one or two sentences on ${t} at ${entry.company}: what it is, who it's for and what you did.`,
    cover: project.media,
    chapters: [
      {
        id: 'overview', name: 'Overview', meta: 'Context',
        lede: `${P} what ${t} is, who it serves and your role on it.`,
        body: [
          `${P} set the scene for ${t}. The company, the product and where it stood when you joined.`,
          `${P} your role, the team around you and how long the work ran.`,
        ],
        images: [{ src: project.media, caption: t }, { caption: 'Team and timeline' }],
      },
      {
        id: 'challenge', name: 'Challenge', meta: 'Problem',
        lede: `${P} the problem ${t} had to solve, in one or two sentences.`,
        body: [
          `${P} what wasn't working and for whom. Numbers if you have them.`,
          `${P} the constraints: time, tech, business goals.`,
        ],
        images: [{ caption: 'The starting point' }, { caption: 'What users told us' }],
      },
      {
        id: 'process', name: 'Process', meta: 'Research → flows',
        lede: `${P} how you got from the problem to a direction.`,
        body: [
          `${P} research: interviews, data, audits.`,
          `${P} flows and early concepts, and what you threw away.`,
          `${P} testing, and what changed because of it.`,
        ],
        images: [{ caption: 'Research synthesis' }, { caption: 'Flows' }, { caption: 'Early concepts' }],
      },
      {
        id: 'solution', name: 'Solution', meta: 'Design',
        lede: `${P} the design that shipped, and the idea at its heart.`,
        body: [
          `${P} walk through the key screens and the decisions behind them.`,
          `${P} the system underneath: components, tokens, prototypes.`,
        ],
        images: [{ src: project.media, caption: `${t}: key screen` }, { caption: 'Detail' }, { caption: 'Prototype' }],
      },
      {
        id: 'outcome', name: 'Outcome', meta: 'Results',
        lede: `${P} what happened after launch.`,
        body: [
          `${P} the results: metrics, adoption, feedback.`,
          `${P} what you learned and what you'd do next.`,
        ],
        images: [{ caption: 'Results' }],
      },
    ],
  }
}
