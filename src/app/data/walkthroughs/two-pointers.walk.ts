import { Walk } from '../../core/models/chapter.models';
import { idx, row, tones } from './scene';

const prices = [2, 4, 7, 9, 11, 15];
const cells = (map: Parameters<typeof tones>[0]) => row(prices, { sub: idx, tone: tones(map) });
const ptrs = (l: number, r: number) => [
  { id: 'L', on: `c${l}`, text: 'L' },
  { id: 'R', on: `c${r}`, text: 'R' },
];

export const WALK: Walk = {
  title: 'Spend a ₹20 gift card on exactly two things',
  intro: 'A sorted price list and a card that has to be used up exactly. Watch two fingers find the pair without trying every combination.',
  stats: ['Sums checked', 'Pairs still possible'],
  learn: [
    { text: 'Why trying every pair gets slow so fast', at: 1 },
    { text: 'Which pointer to move, and why that is safe', at: 3 },
    { text: 'Why the whole search takes about n steps', at: 7 },
  ],
  steps: [
    {
      label: 'The setup',
      kind: 'setup',
      heading: 'Six prices, one gift card',
      text: [
        'The prices are already sorted: 2, 4, 7, 9, 11 and 15 rupees. You want two items that add up to **exactly 20**.',
      ],
      stats: [0, 15],
      scene: { nodes: cells({}), note: 'target = 20' },
    },
    {
      label: 'Try every pair',
      kind: 'try',
      heading: 'Checking every pair works, but slowly',
      text: [
        'The obvious plan: pair 2 with everything, then 4 with everything after it, and so on. Six prices give 15 pairs.',
        'That is fine for six. For 10,000 prices it is about 50 million sums.',
      ],
      stats: [5, 15],
      scene: {
        nodes: cells({ 0: 'active' }),
        edges: [1, 2, 3, 4, 5].map((i) => ({ from: 'c0', to: `c${i}`, dashed: true })),
        note: '2+4, 2+7, 2+9, 2+11, 2+15 … and that is only the first row',
      },
    },
    {
      label: 'Both ends',
      kind: 'idea',
      heading: 'Put one finger at each end',
      text: [
        'L starts on the cheapest item and R on the most expensive. Add them up: 2 + 15 = 17.',
      ],
      key: 'Because the list is sorted, moving L right always makes the sum bigger and moving R left always makes it smaller.',
      stats: [1, 15],
      scene: { nodes: cells({ 0: 'active', 5: 'active' }), tags: ptrs(0, 5), note: '2 + 15 = 17 · too small' },
    },
    {
      label: 'Move L',
      kind: 'step',
      heading: '17 is too small, so 2 is out',
      text: [
        'Could 2 pair with anything? Its biggest possible partner is 15, and even that falls short. So every pair that uses 2 is too small. Cross it off and move L right.',
      ],
      changes: ['- 2 is gone, along with all 5 of its pairs', '~ L moves to 4'],
      stats: [2, 10],
      scene: { nodes: cells({ 0: 'muted', 1: 'active', 5: 'active' }), tags: ptrs(1, 5), note: '4 + 15 = 19 · still too small' },
    },
    {
      label: 'Move L again',
      kind: 'step',
      heading: '19 is still short',
      text: ['Same reasoning: 4 plus the biggest price is not enough, so 4 is out too. L moves to 7.'],
      changes: ['- 4 is gone', '~ L moves to 7'],
      stats: [3, 6],
      scene: { nodes: cells({ 0: 'muted', 1: 'muted', 2: 'active', 5: 'active' }), tags: ptrs(2, 5), note: '7 + 15 = 22 · too big' },
    },
    {
      label: 'Move R',
      kind: 'step',
      heading: '22 is over, so 15 is out',
      text: [
        'Now the sum is too big. 15 is already paired with the cheapest item still left (7) and it is still over budget, so no pair with 15 can work. R moves left.',
      ],
      changes: ['- 15 is gone', '~ R moves to 11'],
      stats: [4, 3],
      scene: {
        nodes: cells({ 0: 'muted', 1: 'muted', 2: 'active', 4: 'active', 5: 'muted' }),
        tags: ptrs(2, 4),
        note: '7 + 11 = 18 · too small',
      },
    },
    {
      label: 'Found it',
      kind: 'win',
      heading: '9 + 11 = 20',
      text: ['18 is too small, so L steps to 9. Nine plus eleven is exactly twenty. Done.'],
      stats: [5, 1],
      scene: {
        nodes: cells({ 0: 'muted', 1: 'muted', 2: 'muted', 3: 'found', 4: 'found', 5: 'muted' }),
        tags: ptrs(3, 4),
        note: '9 + 11 = 20 ✓',
      },
    },
    {
      label: 'Recap',
      kind: 'recap',
      heading: '5 sums instead of 15',
      text: [
        'The fingers only ever move towards each other, so they meet after at most n moves. Six prices took 5 sums. Ten thousand prices would take at most ten thousand, not fifty million.',
      ],
      key: 'Each move rules out a whole row of pairs at once. That only works because the list is sorted.',
      stats: [5, 1],
      scene: {
        nodes: cells({ 0: 'muted', 1: 'muted', 2: 'muted', 3: 'found', 4: 'found', 5: 'muted' }),
        spans: [{ id: 'pair', from: 'c3', to: 'c4', text: 'the pair', tone: 'found' }],
      },
    },
  ],
};
