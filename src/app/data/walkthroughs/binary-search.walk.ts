import { SceneTag, Walk } from '../../core/models/chapter.models';
import { idx, outside, row, tones } from './scene';

const list = [3, 8, 12, 19, 23, 31, 37, 42, 50];
const cells = (lo: number, hi: number, mid?: number, found = false) =>
  row(list, {
    sub: idx,
    tone: (i) => (i === mid ? (found ? 'found' : 'active') : outside(lo, hi)(i)),
  });
const marks = (lo: number, hi: number, mid?: number): SceneTag[] => [
  { id: 'lo', on: `c${lo}`, text: 'lo', below: true, tone: 'idle' },
  { id: 'hi', on: `c${hi}`, text: 'hi', below: true, tone: 'idle' },
  ...(mid === undefined ? [] : [{ id: 'mid', on: `c${mid}`, text: 'mid' }]),
];

export const WALK: Walk = {
  title: 'Is 42 in this sorted list?',
  intro: 'Nine sorted numbers. Instead of reading them one by one, keep looking in the middle of whatever is still possible.',
  stats: ['Looks', 'Still possible'],
  learn: [
    { text: 'Why the middle is the best place to look', at: 2 },
    { text: 'How lo, hi and mid move', at: 3 },
    { text: 'How to tell the number is not there', at: 6 },
  ],
  steps: [
    {
      label: 'The setup',
      kind: 'setup',
      heading: 'Nine numbers, smallest to largest',
      text: ['You want to know whether 42 is in the list, and where.'],
      stats: [0, 9],
      scene: { nodes: row(list, { sub: idx }), note: 'looking for 42' },
    },
    {
      label: 'One by one',
      kind: 'try',
      heading: 'Reading from the left takes 8 looks',
      text: ['3? 8? 12? … You reach 42 on the eighth look. For a million numbers that could be a million looks.'],
      stats: [8, '—'],
      scene: { nodes: row(list, { sub: idx, tone: tones({ 7: 'found' }, 'active') }) },
    },
    {
      label: 'Look in the middle',
      kind: 'idea',
      heading: 'Start in the middle: 23',
      text: ['The middle of slots 0 to 8 is slot 4, which holds 23. 42 is bigger, and the list is sorted, so 42 cannot be in slots 0 to 4.'],
      key: 'One comparison with the middle throws away half of what is left.',
      stats: [1, 9],
      scene: { nodes: cells(0, 8, 4), tags: marks(0, 8, 4), note: '42 > 23 · keep the right half' },
    },
    {
      label: 'Right half',
      kind: 'step',
      heading: 'Now slots 5 to 8. The middle holds 37.',
      text: ['lo moves to 5. The middle of 5 to 8 is slot 6, holding 37. Still smaller than 42, so drop slots 5 and 6 too.'],
      changes: ['~ lo: 0 → 5'],
      stats: [2, 4],
      scene: {
        nodes: cells(5, 8, 6),
        tags: marks(5, 8, 6),
        spans: [{ id: 'range', from: 'c5', to: 'c8', text: 'still possible' }],
        note: '42 > 37 · keep the right part',
      },
    },
    {
      label: 'Found it',
      kind: 'win',
      heading: 'Slots 7 to 8. The middle is 42.',
      text: ['Third look, and there it is in slot 7.'],
      changes: ['~ lo: 5 → 7'],
      stats: [3, 2],
      scene: {
        nodes: cells(7, 8, 7, true),
        tags: marks(7, 8, 7),
        spans: [{ id: 'range', from: 'c7', to: 'c8', text: 'still possible', tone: 'found' }],
        note: '42 = 42 ✓',
      },
    },
    {
      label: '3 looks, not 8',
      kind: 'step',
      heading: 'The range went 9 → 4 → 2',
      text: ['Every look cut what was left in half. That is why it took 3 looks rather than 8.'],
      stats: [3, 2],
      scene: { nodes: cells(7, 7, 7, true), tags: marks(7, 8, 7) },
    },
    {
      label: 'Not there?',
      kind: 'problem',
      heading: 'Searching for 40 instead',
      text: [
        'Same path until slot 7, where 42 > 40, so hi moves left of it, to slot 6. Now hi is before lo. The range is empty, and that is how you know 40 is not in the list.',
      ],
      key: 'Loop while lo ≤ hi. When they cross, stop: the value is missing.',
      stats: [3, 0],
      scene: {
        nodes: row(list, { sub: idx, tone: (i) => (i === 6 || i === 7 ? 'warn' : 'muted') }),
        tags: [
          { id: 'lo', on: 'c7', text: 'lo', below: true, tone: 'warn' },
          { id: 'hi', on: 'c6', text: 'hi', below: true, tone: 'warn' },
        ],
        note: 'hi < lo · 40 is not here',
      },
    },
    {
      label: 'Recap',
      kind: 'recap',
      heading: 'About 20 looks for a million items',
      text: [
        'Halving means the looks grow with log₂ n. A thousand items take about 10 looks, a million about 20, a billion about 30.',
        'The catch: the data must be sorted, and you need a yes/no question that tells you which half to keep.',
      ],
      stats: [3, '—'],
      scene: { nodes: cells(0, 8, 7, true), note: '1,000 → 10 · 1,000,000 → 20 · 1,000,000,000 → 30' },
    },
  ],
};
