import { SceneEdge, Tone, Walk } from '../../core/models/chapter.models';
import { tree } from './scene';

const base: (number | null)[] = [50, 30, 70, 20, 40, 60, 80];
const withNew: (number | null)[] = [...base, null, null, null, null, null, 65];
const bst = (values: (number | null)[], tone: Record<number, Tone> = {}, rest?: Tone) =>
  tree(values, { width: 440, level: 80, tone: (i) => tone[i] ?? rest });
/** The same tree, with the path taken so far drawn in colour. */
const walked = (values: (number | null)[], path: number[], tone: Record<number, Tone>, rest?: Tone) => {
  const { nodes, edges } = bst(values, tone, rest);
  const on = new Set(path.slice(1).map((i) => `t${i}`));
  return { nodes, edges: edges.map((e): SceneEdge => (on.has(e.to) ? { ...e, tone: 'active', arrow: true } : e)) };
};

export const WALK: Walk = {
  title: 'Find 40, then add 65, in a binary search tree',
  intro: 'In this tree everything on the left of a number is smaller and everything on the right is bigger. That one rule tells you which way to turn at every step.',
  stats: ['Nodes visited', 'Nodes in tree'],
  learn: [
    { text: 'How "left is smaller" steers every step', at: 1 },
    { text: 'Why adding a value walks the same path as finding it', at: 4 },
    { text: 'Why the tree\'s shape decides its speed', at: 6 },
  ],
  steps: [
    {
      label: 'The setup',
      kind: 'setup',
      heading: 'Seven numbers, arranged by one rule',
      text: ['50 is at the top (the root). 30 and everything under it are smaller than 50. 70 and everything under it are bigger.'],
      stats: [0, 7],
      scene: bst(base),
    },
    {
      label: 'Start at 50',
      kind: 'step',
      heading: 'Looking for 40: start at the root',
      text: ['40 is smaller than 50, so it can only be on the left. The whole right side (70, 60, 80) is ruled out in one go.'],
      stats: [1, 7],
      scene: { ...walked(base, [0], { 0: 'active', 2: 'muted', 5: 'muted', 6: 'muted' }), tags: [{ id: 'you', on: 't0', text: '40 < 50 · go left' }] },
    },
    {
      label: 'Then 30',
      kind: 'step',
      heading: '40 is bigger than 30, so go right',
      text: ['20 is ruled out now as well.'],
      stats: [2, 7],
      scene: {
        ...walked(base, [0, 1], { 1: 'active', 2: 'muted', 3: 'muted', 5: 'muted', 6: 'muted' }),
        tags: [{ id: 'you', on: 't1', text: '40 > 30 · go right' }],
      },
    },
    {
      label: 'Found 40',
      kind: 'win',
      heading: 'Found after 3 nodes',
      text: ['Three nodes visited out of seven. In a balanced tree of a million values, it would be about 20.'],
      stats: [3, 7],
      scene: { ...walked(base, [0, 1, 4], { 4: 'found' }, 'muted'), tags: [{ id: 'you', on: 't4', text: 'found' }] },
    },
    {
      label: 'Add 65',
      kind: 'step',
      heading: 'Adding 65 walks the same way',
      text: ['65 > 50, go right. 65 < 70, go left. 65 > 60, go right. That spot is empty, so that is where 65 belongs.'],
      stats: [3, 7],
      scene: { ...walked(base, [0, 2, 5], { 0: 'active', 2: 'active', 5: 'active' }, 'muted'), tags: [{ id: 'you', on: 't5', text: '65 > 60 · right is empty' }] },
    },
    {
      label: '65 is in',
      kind: 'win',
      heading: '65 hangs off 60',
      text: ['No other node moved. The rule still holds everywhere.'],
      changes: ['+ 65 as the right child of 60'],
      stats: [3, 8],
      scene: walked(withNew, [0, 2, 5, 12], { 12: 'new' }),
    },
    {
      label: 'Bad shape',
      kind: 'problem',
      heading: 'Add 10, 20, 30, 40 in order and you get a line',
      text: [
        'Each new value is bigger than the last, so it always goes right. The "tree" is really a list, and finding 40 means visiting every node.',
      ],
      key: 'Speed depends on height. A tidy tree has height about log n; a lopsided one can have height n.',
      stats: [4, 4],
      scene: tree([10, null, 20, null, null, null, 30, null, null, null, null, null, null, null, 40], {
        width: 440,
        level: 64,
        tone: () => 'warn',
      }),
    },
    {
      label: 'Recap',
      kind: 'recap',
      heading: 'Halve the choices at every node',
      text: [
        'Search, insert and delete all walk one path from the root, so they cost the height of the tree. Self-balancing trees (red-black, AVL) keep that height near log n. Java\'s TreeMap, C++\'s std::map and database indexes are built this way.',
      ],
      stats: [3, 8],
      scene: bst(withNew),
    },
  ],
};
