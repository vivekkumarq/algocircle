import { Level } from './content.models';

/**
 * Lesson content is authored as typed blocks rather than HTML, so a chapter is
 * data that can be rendered, searched, counted and re-styled without touching
 * the prose. `text` fields accept a tiny inline markup: `code` and **bold**.
 */
export type Block =
  | { kind: 'para'; text: string }
  | { kind: 'heading'; text: string }
  | { kind: 'list'; items: string[]; ordered?: boolean }
  | { kind: 'code'; language: CodeLanguage; source: string; caption?: string }
  | { kind: 'callout'; tone: CalloutTone; title?: string; text: string }
  | { kind: 'table'; headers: string[]; rows: string[][]; caption?: string }
  | { kind: 'steps'; items: { title: string; text: string }[] }
  | { kind: 'diagram'; art: string; caption?: string }
  /**
   * A hand-drawn figure. `body` is the inside of an `<svg>`, authored in this
   * repository and drawn with the shared `dg-*` classes so one drawing is
   * correct in every palette. It is trusted content, not user input; a test
   * rejects anything script-shaped.
   */
  | { kind: 'figure'; body: string; label: string; height: number; caption?: string }
  | { kind: 'visual'; name: string; caption?: string }
  | { kind: 'compare'; columns: { title: string; points: string[] }[] }
  | { kind: 'check'; question: string; answer: string }
  /**
   * A decision flowchart the reader walks with Yes / No. Questions are asked
   * in order; the first "yes" gives the answer, all "no" falls to `otherwise`.
   */
  | {
      kind: 'decide';
      title: string;
      start: string;
      questions: { ask: string; yes: string }[];
      otherwise: string;
    }
  /** The flowchart of an algorithm's main loop: set up, test, branch, repeat. */
  | {
      kind: 'loop';
      title: string;
      init: string;
      test: string;
      step?: string;
      cases: { when: string; then: string }[];
      exit: string;
      caption?: string;
    };

export type CodeLanguage = 'java' | 'cpp' | 'python' | 'typescript' | 'pseudocode' | 'text';

/**
 * `key` = remember this, `note` = aside, `trap` = the mistake people make,
 * `real` = the same idea running in something the reader has used.
 */
export type CalloutTone = 'key' | 'note' | 'trap' | 'why' | 'real';

export interface ChapterSection {
  /** Anchor id, also used by the in-page table of contents. */
  id: string;
  title: string;
  blocks: Block[];
}

export interface Chapter {
  slug: string;
  title: string;
  /** Short label for the previous/next strip and the sidebar. */
  shortTitle?: string;
  level: Level;
  order: number;
  summary: string;
  /** Plain "what this actually is", shown before anything else on the page. */
  definition: { heading: string; text: string };
  readingMinutes: number;
  /** What the reader can do afterwards, phrased as outcomes. */
  objectives: string[];
  prerequisites: string[];
  sections: ChapterSection[];
  keyTakeaways: string[];
  /** Roadmap stage this chapter belongs to. */
  stage: string;
  /** The illustrated example the page opens with; loaded alongside the lesson. */
  walk?: Walk;
}

/* ---------------------------------------------------------------------------
   Walkthroughs: one small, concrete problem per topic, solved a step at a time
   over a drawing that changes with each step.
   --------------------------------------------------------------------------- */

/** How a piece of the drawing reads: being looked at, the answer, ruled out... */
export type Tone = 'idle' | 'active' | 'found' | 'warn' | 'muted' | 'new';

/** A box (or, with `round`, a circle) centred on x, y. */
export interface SceneNode {
  id: string;
  x: number;
  y: number;
  text: string;
  /** Small second line inside the shape: an index, an address, a count. */
  sub?: string;
  round?: boolean;
  tone?: Tone;
  /** Box width; 48 by default. */
  w?: number;
}

export interface SceneEdge {
  from: string;
  to: string;
  tone?: Tone;
  text?: string;
  /** Draw an arrowhead at `to`. */
  arrow?: boolean;
  /** A dot travels along the edge, for data on the move. */
  flow?: boolean;
  dashed?: boolean;
}

/** A label pinned above (or below) a node: a pointer name like L, R or mid. */
export interface SceneTag {
  id: string;
  on: string;
  text: string;
  below?: boolean;
  tone?: Tone;
}

/** A band behind a run of nodes: a window, a search range, a group. */
export interface SceneSpan {
  id: string;
  from: string;
  to: string;
  text?: string;
  tone?: Tone;
}

export interface Scene {
  nodes: SceneNode[];
  edges?: SceneEdge[];
  tags?: SceneTag[];
  spans?: SceneSpan[];
  /** One line under the drawing, like a sum being checked. */
  note?: string;
}

export type WalkKind = 'setup' | 'try' | 'problem' | 'idea' | 'step' | 'win' | 'recap';

export interface WalkStep {
  /** Two or three words for the step track. */
  label: string;
  kind: WalkKind;
  heading: string;
  text: string[];
  key?: string;
  /** Each starts with `+ `, `~ ` or `- `: added, changed, removed. */
  changes?: string[];
  /** Values for the walk's `stats`, in the same order. */
  stats?: (string | number)[];
  scene: Scene;
}

export interface Walk {
  title: string;
  intro: string;
  /** Counters shown on the drawing; each step fills in their values. */
  stats?: string[];
  /** What the reader picks up, ticked off once step `at` (0-based) is reached. */
  learn: { text: string; at: number }[];
  steps: WalkStep[];
}
