import { SceneEdge, Walk } from '../../core/models/chapter.models';
import { row, tones } from './scene';

const guests = ['Ana', 'Ben', 'Cy', 'Dev', 'Eva'];
const list = (map: Parameters<typeof tones>[0], rest?: Parameters<typeof tones>[1]) =>
  row(guests, { w: 52, tone: tones(map, rest) });
const from = (a: number): SceneEdge[] =>
  guests.slice(a + 1).map((_, k) => ({ from: `c${a}`, to: `c${a + 1 + k}`, dashed: true }));
const seen = (n: number) => row(guests.slice(0, n), { y: 110, prefix: 's', w: 52, tone: () => 'found' });

export const WALK: Walk = {
  title: 'Is anyone on the guest list twice?',
  intro: 'Two ways to check the same list. Count the steps each one takes, then see what happens when the list gets bigger.',
  stats: ['Comparisons', 'Guests'],
  learn: [
    { text: 'Count steps, not seconds', at: 1 },
    { text: 'Why a loop inside a loop is O(n²)', at: 4 },
    { text: 'How remembering what you saw makes it O(n)', at: 6 },
  ],
  steps: [
    {
      label: 'The setup',
      kind: 'setup',
      heading: 'Five names. Any repeats?',
      text: ['You are checking a party list before printing badges. There are 5 guests, and you want to know if any name appears twice.'],
      stats: [0, 5],
      scene: { nodes: list({}) },
    },
    {
      label: 'Ana vs all',
      kind: 'try',
      heading: 'Compare Ana with everyone after her',
      text: ['Ana against Ben, Cy, Dev and Eva. Four comparisons, no match.'],
      stats: [4, 5],
      scene: { nodes: list({ 0: 'active' }), edges: from(0) },
    },
    {
      label: 'Ben vs rest',
      kind: 'step',
      heading: 'Then Ben with the ones after him',
      text: ['Ben does not need to meet Ana again. Three more comparisons.'],
      stats: [7, 5],
      scene: { nodes: list({ 0: 'muted', 1: 'active' }), edges: from(1) },
    },
    {
      label: 'And so on',
      kind: 'step',
      heading: '4 + 3 + 2 + 1 = 10',
      text: ['Cy does 2, Dev does 1, Eva has nobody left. Ten comparisons for five guests.'],
      stats: [10, 5],
      scene: { nodes: list({}, 'muted'), note: '4 + 3 + 2 + 1 = 10 comparisons' },
    },
    {
      label: 'Grow the list',
      kind: 'problem',
      heading: 'Double the guests, four times the work',
      text: [
        'With 10 guests it is 45 comparisons. With 1,000 guests it is 499,500. Each new guest has to be compared with everyone already there.',
      ],
      key: 'Big-O describes how the work grows as the input grows. Pairs of n things grow like n², so this method is O(n²).',
      stats: ['499,500', '1,000'],
      scene: { nodes: list({}, 'warn'), note: 'n = 10 → 45 · n = 100 → 4,950 · n = 1,000 → 499,500' },
    },
    {
      label: 'Remember names',
      kind: 'idea',
      heading: 'Read once, remember who you have seen',
      text: [
        'Go down the list one time and drop each name into a set. Before adding a name, ask the set "have I seen this?" A set answers in about one step.',
      ],
      stats: [3, 5],
      scene: {
        nodes: [...list({ 0: 'muted', 1: 'muted', 2: 'muted', 3: 'active' }), ...seen(3)],
        edges: [{ from: 'c3', to: 's2', arrow: true, flow: true, text: 'seen Dev?' }],
        spans: [{ id: 'set', from: 's0', to: 's2', text: 'seen so far', tone: 'found' }],
      },
    },
    {
      label: 'One pass',
      kind: 'win',
      heading: '5 checks instead of 10',
      text: ['Every guest is checked exactly once. For 1,000 guests that is 1,000 checks, not half a million.'],
      stats: [5, 5],
      scene: {
        nodes: [...list({}, 'muted'), ...seen(5)],
        spans: [{ id: 'set', from: 's0', to: 's4', text: 'seen so far', tone: 'found' }],
        note: 'no repeats · O(n)',
      },
    },
    {
      label: 'Recap',
      kind: 'recap',
      heading: 'A little memory for a lot of time',
      text: [
        'The first method needs no extra space but its work grows with n². The second keeps a set of n names and its work grows with n. For big inputs the second wins by miles.',
      ],
      key: 'When you see a loop inside a loop, ask whether a set or a map could remember the answer instead.',
      stats: [5, 5],
      scene: { nodes: [...list({}, 'muted'), ...seen(5)] },
    },
  ],
};
