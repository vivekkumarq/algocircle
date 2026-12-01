import { SceneEdge, SceneNode, SceneTag, Tone, Walk } from '../../core/models/chapter.models';

const SPACE = 80;
const names = ['A', 'B', 'C', 'D'];
const train = (tone: Record<string, Tone> = {}): SceneNode[] => [
  { id: 'nullL', x: -SPACE, y: 0, w: 44, text: '∅', tone: 'muted' },
  ...names.map((name, i) => ({ id: name, x: i * SPACE, y: 0, text: name, tone: tone[name] })),
  { id: 'nullR', x: 4 * SPACE, y: 0, w: 44, text: '∅', tone: 'muted' },
];
const link = (from: string, to: string, tone?: Tone): SceneEdge => ({ from, to, arrow: true, tone });
/** Links after `flipped` carriages have been turned around. */
const links = (flipped: number): SceneEdge[] => {
  const all = ['A', 'B', 'C', 'D', 'nullR'];
  return names.map((name, i) =>
    i < flipped ? link(name, i ? names[i - 1] : 'nullL', 'found') : link(name, all[i + 1]),
  );
};
const ptrs = (prev: string, cur: string, next?: string): SceneTag[] => [
  { id: 'prev', on: prev, text: 'prev', tone: 'idle' },
  { id: 'cur', on: cur, text: 'cur' },
  ...(next ? [{ id: 'next', on: next, text: 'next', below: true, tone: 'new' as Tone }] : []),
];

export const WALK: Walk = {
  title: 'Turn a 4-carriage train around',
  intro: 'In a linked list each item only knows the one after it. Reversing it means turning every arrow around without losing the rest of the train.',
  stats: ['Arrows flipped', 'Extra memory'],
  learn: [
    { text: 'Why you save "next" before flipping', at: 2 },
    { text: 'How three pointers walk the list', at: 3 },
    { text: 'Why it needs no extra list', at: 7 },
  ],
  steps: [
    {
      label: 'The setup',
      kind: 'setup',
      heading: 'A → B → C → D',
      text: ['Each carriage holds a value and an arrow to the next one. D points to nothing (∅). You only have a handle on A, the head.'],
      stats: [0, '3 pointers'],
      scene: { nodes: train(), edges: links(0), tags: [{ id: 'head', on: 'A', text: 'head', tone: 'idle' }] },
    },
    {
      label: 'Start',
      kind: 'step',
      heading: 'prev = ∅, cur = A',
      text: ['prev is where the flipped part of the train ends. At the start nothing is flipped, so it is ∅.'],
      stats: [0, '3 pointers'],
      scene: { nodes: train({ A: 'active' }), edges: links(0), tags: ptrs('nullL', 'A') },
    },
    {
      label: 'Save, then flip A',
      kind: 'idea',
      heading: 'Save B first, then point A backwards',
      text: [
        'Write down next = B before touching anything. Then turn A\'s arrow to point at prev (∅).',
      ],
      key: 'Flip first and you lose B, C and D for good, because A was the only thing that knew where they were.',
      changes: ['+ next = B', '~ A now points to ∅'],
      stats: [1, '3 pointers'],
      scene: { nodes: train({ A: 'active' }), edges: links(1), tags: ptrs('nullL', 'A', 'B') },
    },
    {
      label: 'Move along',
      kind: 'step',
      heading: 'Step forward, flip B',
      text: ['prev moves to A, cur moves to B. Save next = C, then point B back at A.'],
      changes: ['~ B now points to A'],
      stats: [2, '3 pointers'],
      scene: { nodes: train({ B: 'active' }), edges: links(2), tags: ptrs('A', 'B', 'C') },
    },
    {
      label: 'Flip C',
      kind: 'step',
      heading: 'Same three moves for C',
      text: ['Save next = D, point C back at B, step forward.'],
      changes: ['~ C now points to B'],
      stats: [3, '3 pointers'],
      scene: { nodes: train({ C: 'active' }), edges: links(3), tags: ptrs('B', 'C', 'D') },
    },
    {
      label: 'Flip D',
      kind: 'step',
      heading: 'And for D',
      text: ['Save next = ∅, point D back at C. Now cur becomes ∅, which means there is nothing left to flip.'],
      changes: ['~ D now points to C'],
      stats: [4, '3 pointers'],
      scene: { nodes: train({ D: 'active' }), edges: links(4), tags: ptrs('D', 'nullR') },
    },
    {
      label: 'New head',
      kind: 'win',
      heading: 'D → C → B → A → ∅',
      text: ['prev is sitting on D, so D is the new head. Every arrow was turned exactly once.'],
      stats: [4, '3 pointers'],
      scene: {
        nodes: train({ A: 'found', B: 'found', C: 'found', D: 'found' }),
        edges: links(4),
        tags: [{ id: 'head', on: 'D', text: 'head' }],
      },
    },
    {
      label: 'Recap',
      kind: 'recap',
      heading: 'Save, flip, step',
      text: [
        'One pass over the list, so O(n) time. Only three pointers of extra memory however long the train is, so O(1) space.',
      ],
      key: 'With linked lists, always grab the pointer you are about to overwrite before you overwrite it.',
      stats: [4, '3 pointers'],
      scene: { nodes: train(), edges: links(4), tags: [{ id: 'head', on: 'D', text: 'head', tone: 'idle' }] },
    },
  ],
};
