import { Walk } from '../../core/models/chapter.models';
import { row, tones, tree } from './scene';

const ways = [1, 1, 2, 3, 5, 8];
/** The table, filled up to `upTo`; the rest shows "?". */
const table = (upTo: number, map: Parameters<typeof tones>[0] = {}) =>
  row(
    ways.map((w, i) => (i <= upTo ? w : '?')),
    { y: 70, x: 25, sub: (i) => `step ${i}`, tone: tones(map, undefined) },
  );
const calls = tree(['w(5)', 'w(4)', 'w(3)', 'w(3)', 'w(2)', 'w(2)', 'w(1)'], {
  width: 400,
  level: 70,
  tone: (i) => (i === 2 || i === 3 ? 'warn' : i === 4 || i === 5 ? 'new' : undefined),
});

export const WALK: Walk = {
  title: 'How many ways up a 5-step staircase?',
  intro: 'You can climb 1 or 2 steps at a time. Count the different ways to reach the top. The obvious recursion works, then falls over, and a small table fixes it.',
  stats: ['Work done', 'Answer'],
  learn: [
    { text: 'How to spot the same question being asked twice', at: 1 },
    { text: 'Filling a table from the smallest case up', at: 3 },
    { text: 'Why the cost drops from exponential to n', at: 7 },
  ],
  steps: [
    {
      label: 'The setup',
      kind: 'setup',
      heading: 'Five steps, strides of 1 or 2',
      text: [
        'To stand on step 5 your last move was either from step 4 (a 1-stride) or from step 3 (a 2-stride). So ways(5) = ways(4) + ways(3).',
      ],
      stats: ['—', '?'],
      scene: { nodes: table(-1) },
    },
    {
      label: 'Plain recursion',
      kind: 'try',
      heading: 'Let the function call itself',
      text: [
        'ways(5) asks for ways(4) and ways(3). ways(4) asks for ways(3) again, and ways(2), and so on. Look at the drawing: ways(3) is worked out twice, ways(2) three times.',
      ],
      stats: ['15 calls', '8'],
      scene: { ...calls, note: '5 steps: 15 calls · 30 steps: about 2.7 million calls' },
    },
    {
      label: 'Write it down',
      kind: 'idea',
      heading: 'Answer each question once, then look it up',
      text: ['Every repeat call asks a question that was already answered. Keep a table with one box per step and fill each box exactly once.'],
      key: 'Dynamic programming = solving each small problem once and reusing the answer.',
      stats: ['0 boxes', '?'],
      scene: { nodes: table(-1, {}) },
    },
    {
      label: 'Easy boxes',
      kind: 'step',
      heading: 'Steps 0 and 1 have one way each',
      text: ['Standing at the bottom counts as one way. Reaching step 1 can only be a single 1-stride.'],
      changes: ['+ ways(0) = 1', '+ ways(1) = 1'],
      stats: ['2 boxes', '?'],
      scene: { nodes: table(1, { 0: 'new', 1: 'new' }) },
    },
    {
      label: 'Step 2',
      kind: 'step',
      heading: 'ways(2) = ways(1) + ways(0) = 2',
      text: ['Both answers are already in the table. No recursion needed, just one addition.'],
      stats: ['3 boxes', '?'],
      scene: { nodes: table(2, { 0: 'active', 1: 'active', 2: 'new' }), note: '1 + 1 = 2' },
    },
    {
      label: 'Step 3',
      kind: 'step',
      heading: 'ways(3) = 2 + 1 = 3',
      text: ['Each new box only looks at the two boxes before it.'],
      stats: ['4 boxes', '?'],
      scene: { nodes: table(3, { 1: 'active', 2: 'active', 3: 'new' }), note: '2 + 1 = 3' },
    },
    {
      label: 'Steps 4 and 5',
      kind: 'win',
      heading: 'ways(4) = 5, ways(5) = 8',
      text: ['Two more additions and the answer is 8 different ways to climb five steps.'],
      stats: ['6 boxes', 8],
      scene: { nodes: table(5, { 3: 'active', 4: 'active', 5: 'found' }), note: '3 + 2 = 5 · 5 + 3 = 8' },
    },
    {
      label: 'Recap',
      kind: 'recap',
      heading: '31 boxes instead of 2.7 million calls',
      text: [
        'For 30 steps the table has 31 boxes and does 29 additions. The plain recursion makes about 2.7 million calls for the same answer.',
        'Look for two signs: the answer is built from answers to smaller versions, and those smaller versions repeat.',
      ],
      stats: ['6 boxes', 8],
      scene: { nodes: table(5, { 5: 'found' }) },
    },
  ],
};
