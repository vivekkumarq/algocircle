import { SceneEdge, Walk } from '../../core/models/chapter.models';
import { GAP, row, tones } from './scene';

const input = (map: Parameters<typeof tones>[0] = {}) =>
  row([7, 3, 11, 2], { x: GAP / 2, sub: (i) => `#${i}`, tone: tones(map) });
const buckets = (values: string[], map: Parameters<typeof tones>[0] = {}) =>
  row(values.map((v) => v || '·'), { y: 132, prefix: 'b', sub: (i) => `bucket ${i}`, w: 52, tone: tones(map) });
const hop = (from: number, to: number, text: string): SceneEdge => ({
  from: `c${from}`,
  to: `b${to}`,
  arrow: true,
  flow: true,
  text,
});

export const WALK: Walk = {
  title: 'Find two numbers that add up to 9, in one pass',
  intro: 'A hash table lets you ask "have I seen this before?" without searching. Watch it turn a pair-hunting problem into a single walk.',
  stats: ['Numbers read', 'Buckets looked in'],
  learn: [
    { text: 'How a number picks its own bucket', at: 1 },
    { text: 'Why a lookup never scans the whole table', at: 2 },
    { text: 'What a collision is and why it is fine', at: 6 },
  ],
  steps: [
    {
      label: 'The setup',
      kind: 'setup',
      heading: 'Numbers 7, 3, 11, 2 and a target of 9',
      text: ['Which two add up to 9? Checking every pair works, but it is the slow O(n²) way. Below the numbers are five empty buckets.'],
      stats: [0, 0],
      scene: { nodes: [...input(), ...buckets(['', '', '', '', ''])], note: 'target = 9' },
    },
    {
      label: 'Pick a bucket',
      kind: 'idea',
      heading: 'Each number tells you where it lives',
      text: [
        'The rule here is "bucket = number mod 5". So 7 always goes in bucket 2, and to check for a 7 you only ever look in bucket 2.',
      ],
      key: 'That rule is the hash function. It turns a value straight into a location, so there is nothing to search.',
      stats: [0, 0],
      scene: { nodes: [...input({ 0: 'active' }), ...buckets(['', '', '', '', ''], { 2: 'active' })], edges: [hop(0, 2, '7 mod 5 = 2')] },
    },
    {
      label: 'Read 7',
      kind: 'step',
      heading: '7 needs a 2. Have we seen a 2?',
      text: ['9 − 7 = 2. Bucket 2 is empty, so no. Store 7 in its bucket and move on.'],
      changes: ['+ 7 stored in bucket 2'],
      stats: [1, 1],
      scene: { nodes: [...input({ 0: 'active' }), ...buckets(['', '', '7', '', ''], { 2: 'new' })], edges: [hop(0, 2, 'store')] },
    },
    {
      label: 'Read 3',
      kind: 'step',
      heading: '3 needs a 6',
      text: ['6 would live in bucket 1, which is empty. Store 3 in bucket 3.'],
      changes: ['+ 3 stored in bucket 3'],
      stats: [2, 2],
      scene: { nodes: [...input({ 0: 'muted', 1: 'active' }), ...buckets(['', '', '7', '3', ''], { 3: 'new' })], edges: [hop(1, 3, 'store')] },
    },
    {
      label: 'Read 11',
      kind: 'step',
      heading: '11 is already too big',
      text: ['It would need −2, which is not stored. Keep 11 anyway (bucket 1), since the rule is the same for every number.'],
      changes: ['+ 11 stored in bucket 1'],
      stats: [3, 3],
      scene: {
        nodes: [...input({ 0: 'muted', 1: 'muted', 2: 'active' }), ...buckets(['', '11', '7', '3', ''], { 1: 'new' })],
        edges: [hop(2, 1, 'store')],
      },
    },
    {
      label: 'Read 2',
      kind: 'win',
      heading: '2 needs a 7, and bucket 2 has one',
      text: ['One look in one bucket and the pair is found: 7 + 2 = 9.'],
      stats: [4, 4],
      scene: {
        nodes: [...input({ 0: 'found', 1: 'muted', 2: 'muted', 3: 'found' }), ...buckets(['', '11', '7', '3', ''], { 2: 'found' })],
        edges: [hop(3, 2, 'is 7 here?')],
        note: '7 + 2 = 9 ✓',
      },
    },
    {
      label: 'Collisions',
      kind: 'problem',
      heading: 'Two numbers, one bucket',
      text: [
        'If we had stored 2, it would land in bucket 2 as well, next to 7. That is a collision. The bucket just keeps a short list, and a lookup checks that list.',
        'Real hash tables keep the lists short by adding buckets as they fill up.',
      ],
      stats: [4, 4],
      scene: { nodes: [...input({}), ...buckets(['', '11', '7, 2', '3', ''], { 2: 'warn' })], edges: [hop(3, 2, '2 mod 5 = 2')] },
    },
    {
      label: 'Recap',
      kind: 'recap',
      heading: 'One pass instead of every pair',
      text: ['Each number is read once and causes one bucket lookup. That is O(n) overall, against O(n²) for checking pairs.'],
      key: 'When you catch yourself searching for something you have already seen, store it in a hash map.',
      stats: [4, 4],
      scene: { nodes: [...input({ 0: 'found', 3: 'found' }), ...buckets(['', '11', '7', '3', ''])] },
    },
  ],
};
