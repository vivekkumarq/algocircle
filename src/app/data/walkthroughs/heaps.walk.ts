import { SceneNode, Tone, Walk } from '../../core/models/chapter.models';
import { row, tree } from './scene';

/**
 * The heap drawn twice: as a tree (nodes keyed by value, so a swap slides
 * them past each other) and as the plain array it really lives in.
 */
const heap = (values: number[], tone: Record<number, Tone> = {}) => {
  const { nodes, edges } = tree(values, { width: 360, level: 70, x: 10, id: (v) => `v${v}`, tone: (i) => tone[values[i]] });
  const slots: SceneNode[] = row(values, { y: 238, prefix: 'a', sub: (i) => `[${i}]`, tone: (i) => tone[values[i]] });
  return { nodes: [...nodes, ...slots], edges };
};

export const WALK: Walk = {
  title: 'An emergency room that always sees the most urgent patient first',
  intro: 'Patients arrive in any order, each with an urgency score (1 is most urgent). A min-heap keeps the most urgent one on top without ever fully sorting the list.',
  stats: ['Swaps', 'Next to be seen'],
  learn: [
    { text: 'How a heap sits inside a plain array', at: 0 },
    { text: 'Why adding takes about log n swaps', at: 4 },
    { text: 'How removing the top refills the gap', at: 6 },
  ],
  steps: [
    {
      label: 'The setup',
      kind: 'setup',
      heading: 'Five patients waiting',
      text: [
        'Every parent is more urgent than (or equal to) its children, so the most urgent patient is always at the top. The array below is the same heap: the children of slot i sit at 2i+1 and 2i+2.',
      ],
      stats: [0, 'urgency 3'],
      scene: heap([3, 5, 8, 9, 7]),
    },
    {
      label: 'New patient',
      kind: 'step',
      heading: 'Someone arrives with urgency 1',
      text: ['They go into the next free spot: the end of the array, which is under 8 in the tree.'],
      changes: ['+ 1 added at slot 5'],
      stats: [0, 'urgency 3'],
      scene: heap([3, 5, 8, 9, 7, 1], { 1: 'new' }),
    },
    {
      label: 'Swap with 8',
      kind: 'step',
      heading: '1 is more urgent than its parent 8, so they swap',
      text: ['This is called bubbling up. Only the new patient and its parent are compared.'],
      changes: ['~ 1 and 8 swap places'],
      stats: [1, 'urgency 3'],
      scene: heap([3, 5, 1, 9, 7, 8], { 1: 'new', 8: 'active' }),
    },
    {
      label: 'Swap with 3',
      kind: 'step',
      heading: '1 beats 3 as well, so swap again',
      text: ['Now 1 has reached the top, so it stops.'],
      changes: ['~ 1 and 3 swap places'],
      stats: [2, 'urgency 1'],
      scene: heap([1, 5, 3, 9, 7, 8], { 1: 'new', 3: 'active' }),
    },
    {
      label: 'On top',
      kind: 'win',
      heading: 'Two swaps, and the most urgent is on top',
      text: ['5, 9 and 7 never moved. Only the path from the new spot up to the root was touched.'],
      key: 'A heap with n items is about log n levels tall, so adding costs about log n swaps. A million patients: about 20.',
      stats: [2, 'urgency 1'],
      scene: heap([1, 5, 3, 9, 7, 8], { 1: 'found' }),
    },
    {
      label: 'See patient 1',
      kind: 'step',
      heading: 'Patient 1 is called in',
      text: ['Take the top. To fill the gap, the last item in the array (8) jumps to the top. The shape stays complete, but the order is now wrong.'],
      changes: ['- 1 leaves', '~ 8 moves to the top'],
      stats: [2, '?'],
      scene: heap([8, 5, 3, 9, 7], { 8: 'warn' }),
    },
    {
      label: 'Sift down',
      kind: 'step',
      heading: '8 swaps with its more urgent child, 3',
      text: ['Compare 8 with both children (5 and 3) and swap with the smaller one. 8 now has no children, so it stops. 3 is next to be seen.'],
      changes: ['~ 8 and 3 swap places'],
      stats: [3, 'urgency 3'],
      scene: heap([3, 5, 8, 9, 7], { 3: 'found', 8: 'active' }),
    },
    {
      label: 'Recap',
      kind: 'recap',
      heading: 'Cheap to add, cheap to take the top',
      text: [
        'Adding and removing both cost O(log n). Looking at the top is O(1). Java\'s PriorityQueue, Python\'s heapq, task schedulers and "top K" problems all work like this.',
      ],
      stats: [3, 'urgency 3'],
      scene: heap([3, 5, 8, 9, 7]),
    },
  ],
};
