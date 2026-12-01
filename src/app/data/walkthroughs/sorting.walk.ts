import { SceneNode, SceneSpan, Tone, Walk } from '../../core/models/chapter.models';
import { GAP } from './scene';

/** Cards keyed by value, so each card slides to its new place. */
const hand = (cards: number[], tone: Record<number, Tone> = {}, rest?: Tone): SceneNode[] =>
  cards.map((card, i) => ({ id: `v${card}`, x: i * GAP, y: 0, text: String(card), sub: String(i), tone: tone[card] ?? rest }));
const sorted = (first: number, last: number, tone: Tone = 'found'): SceneSpan[] => [
  { id: 'sorted', from: `v${first}`, to: `v${last}`, text: 'sorted part', tone },
];

export const WALK: Walk = {
  title: 'Sort a hand of cards the way people do',
  intro: 'Most people sort cards by picking up one at a time and sliding it into place. That is insertion sort. Watch where the work goes.',
  stats: ['Comparisons', 'Cards shifted'],
  learn: [
    { text: 'How a sorted part grows from the left', at: 1 },
    { text: 'Why some cards cost more moves than others', at: 3 },
    { text: 'When an O(n²) sort is fine and when it is not', at: 6 },
  ],
  steps: [
    {
      label: 'The setup',
      kind: 'setup',
      heading: 'Five cards: 7, 3, 5, 2, 9',
      text: ['Think of the first card as a sorted pile of one. Every other card will be slotted into that pile.'],
      stats: [0, 0],
      scene: { nodes: hand([7, 3, 5, 2, 9]), spans: sorted(7, 7) },
    },
    {
      label: 'Take the 3',
      kind: 'step',
      heading: '3 is smaller than 7',
      text: ['7 shifts right and 3 slides in front of it. The sorted part is now 3, 7.'],
      changes: ['~ 7 shifts one place right', '+ 3 goes to the front'],
      stats: [1, 1],
      scene: { nodes: hand([3, 7, 5, 2, 9], { 3: 'new' }), spans: sorted(3, 7) },
    },
    {
      label: 'Take the 5',
      kind: 'step',
      heading: '5 fits between 3 and 7',
      text: ['Compare with 7: smaller, so 7 shifts. Compare with 3: bigger, so stop. Two comparisons, one shift.'],
      stats: [3, 2],
      scene: { nodes: hand([3, 5, 7, 2, 9], { 5: 'new' }), spans: sorted(3, 7) },
    },
    {
      label: 'Take the 2',
      kind: 'step',
      heading: '2 has to travel all the way',
      text: ['It is smaller than 7, 5 and 3, so all three shift right and 2 lands at the front. The smaller a card, the further it travels.'],
      changes: ['~ 7, 5 and 3 each shift right', '+ 2 goes to the front'],
      stats: [6, 5],
      scene: { nodes: hand([2, 3, 5, 7, 9], { 2: 'new', 3: 'active', 5: 'active', 7: 'active' }), spans: sorted(2, 7) },
    },
    {
      label: 'Take the 9',
      kind: 'step',
      heading: '9 is already in place',
      text: ['One comparison with 7 and nothing moves.'],
      stats: [7, 5],
      scene: { nodes: hand([2, 3, 5, 7, 9], { 9: 'new' }), spans: sorted(2, 9) },
    },
    {
      label: 'Sorted',
      kind: 'win',
      heading: '2, 3, 5, 7, 9',
      text: ['Seven comparisons and five shifts. On a hand of five cards you would never notice.'],
      stats: [7, 5],
      scene: { nodes: hand([2, 3, 5, 7, 9], {}, 'found') },
    },
    {
      label: 'Worst case',
      kind: 'problem',
      heading: 'A backwards hand is the worst case',
      text: [
        'If the cards arrive as 9, 7, 5, 3, 2, every new card travels to the very front. That is about n²/2 moves. For a million items, about 500 billion.',
      ],
      stats: [10, 10],
      scene: { nodes: hand([9, 7, 5, 3, 2], {}, 'warn'), note: 'every card shifts past all the cards before it' },
    },
    {
      label: 'Recap',
      kind: 'recap',
      heading: 'Great for small or nearly sorted data',
      text: [
        'Insertion sort is O(n²) in the worst case but close to O(n) when the data is almost sorted. Big sorts use merge sort or quicksort-style methods, which run in O(n log n). Your language\'s built-in sort already does this.',
      ],
      key: 'Count how far items have to travel. That distance is the real cost of a sort.',
      stats: [7, 5],
      scene: { nodes: hand([2, 3, 5, 7, 9], {}, 'found'), spans: sorted(2, 9) },
    },
  ],
};
