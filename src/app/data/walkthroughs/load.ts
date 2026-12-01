import { Walk } from '../../core/models/chapter.models';

/** One chunk per topic, like the lessons, so a page downloads only its own walkthrough. */
const LOADERS: Record<string, () => Promise<Walk>> = {
  'why-dsa': () => import('./why-dsa.walk').then((m) => m.WALK),
  foundations: () => import('./foundations.walk').then((m) => m.WALK),
  complexity: () => import('./complexity.walk').then((m) => m.WALK),
  mathematics: () => import('./mathematics.walk').then((m) => m.WALK),
  arrays: () => import('./arrays.walk').then((m) => m.WALK),
  strings: () => import('./strings.walk').then((m) => m.WALK),
  hashing: () => import('./hashing.walk').then((m) => m.WALK),
  'two-pointers': () => import('./two-pointers.walk').then((m) => m.WALK),
  'sliding-window': () => import('./sliding-window.walk').then((m) => m.WALK),
  'binary-search': () => import('./binary-search.walk').then((m) => m.WALK),
  sorting: () => import('./sorting.walk').then((m) => m.WALK),
  recursion: () => import('./recursion.walk').then((m) => m.WALK),
  'linked-lists': () => import('./linked-lists.walk').then((m) => m.WALK),
  'stacks-queues': () => import('./stacks-queues.walk').then((m) => m.WALK),
  trees: () => import('./trees.walk').then((m) => m.WALK),
  heaps: () => import('./heaps.walk').then((m) => m.WALK),
  graphs: () => import('./graphs.walk').then((m) => m.WALK),
  greedy: () => import('./greedy.walk').then((m) => m.WALK),
  'dynamic-programming': () => import('./dynamic-programming.walk').then((m) => m.WALK),
  advanced: () => import('./advanced.walk').then((m) => m.WALK),
};

export const WALK_SLUGS = Object.keys(LOADERS);

export function loadWalk(slug: string): Promise<Walk | undefined> {
  return LOADERS[slug]?.() ?? Promise.resolve(undefined);
}
