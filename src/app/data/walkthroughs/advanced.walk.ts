import { SceneEdge, SceneNode, Tone, Walk } from '../../core/models/chapter.models';

/** A trie for car, cat and cow; `end` marks a letter that finishes a word. */
const spots: Record<string, [number, number, string, boolean?]> = {
  root: [140, 0, '·'],
  c: [140, 74, 'c'],
  a: [70, 148, 'a'],
  o: [210, 148, 'o'],
  r: [25, 222, 'r', true],
  t: [115, 222, 't', true],
  w: [210, 222, 'w', true],
};
const parent: Record<string, string> = { c: 'root', a: 'c', o: 'c', r: 'a', t: 'a', w: 'o' };

const trie = (ids: string[], tone: Record<string, Tone> = {}, path: string[] = []) => ({
  nodes: ids.map((id): SceneNode => {
    const [x, y, text, end] = spots[id];
    return { id, x, y, text, round: true, sub: end ? 'end' : undefined, tone: tone[id] };
  }),
  edges: ids
    .filter((id) => parent[id])
    .map((id): SceneEdge => ({ from: parent[id], to: id, arrow: true, ...(path.includes(id) ? { tone: 'active', flow: true } : {}) })),
});

export const WALK: Walk = {
  title: 'Suggest words as someone types',
  intro: 'A trie stores words letter by letter, and words that start the same way share the same path. That makes "everything starting with ca" a short walk.',
  stats: ['Letters stored', 'Words'],
  learn: [
    { text: 'How shared starts save space', at: 2 },
    { text: 'Why a lookup ignores the size of the dictionary', at: 4 },
    { text: 'Where the suggestions come from', at: 5 },
  ],
  steps: [
    {
      label: 'The setup',
      kind: 'setup',
      heading: 'An empty trie',
      text: ['There is just a root. Each word you add becomes a path down from it, one letter per step.'],
      stats: [0, 0],
      scene: trie(['root']),
    },
    {
      label: 'Add "car"',
      kind: 'step',
      heading: 'Three letters, three new nodes',
      text: ['c, then a, then r. The r is marked as the end of a word.'],
      changes: ['+ c, a, r'],
      stats: [3, 1],
      scene: trie(['root', 'c', 'a', 'r'], { c: 'new', a: 'new', r: 'new' }),
    },
    {
      label: 'Add "cat"',
      kind: 'idea',
      heading: '"cat" reuses c and a',
      text: ['Walk down c and a, which already exist. Only the t is new.'],
      key: 'Words that share a beginning share the same nodes. Thousands of words starting "inter…" store those letters once.',
      changes: ['+ t'],
      stats: [4, 2],
      scene: trie(['root', 'c', 'a', 'r', 't'], { t: 'new' }, ['c', 'a']),
    },
    {
      label: 'Add "cow"',
      kind: 'step',
      heading: '"cow" shares only the c',
      text: ['After c the path splits: o and w are new.'],
      changes: ['+ o, w'],
      stats: [6, 3],
      scene: trie(['root', 'c', 'a', 'o', 'r', 't', 'w'], { o: 'new', w: 'new' }, ['c']),
    },
    {
      label: 'Type "ca"',
      kind: 'step',
      heading: 'Someone types "ca"',
      text: ['Follow c, then a. Two steps, because the prefix has two letters. It would still be two steps with a million words stored.'],
      stats: [6, 3],
      scene: trie(['root', 'c', 'a', 'o', 'r', 't', 'w'], { c: 'active', a: 'active', o: 'muted', w: 'muted' }, ['c', 'a']),
    },
    {
      label: 'Suggestions',
      kind: 'win',
      heading: 'Everything under "a" is a suggestion',
      text: ['Below a sit r and t, both ends of words: **car** and **cat**. "cow" is on another branch, so it is never even looked at.'],
      stats: [6, 3],
      scene: trie(['root', 'c', 'a', 'o', 'r', 't', 'w'], { c: 'active', a: 'active', r: 'found', t: 'found', o: 'muted', w: 'muted' }, ['c', 'a']),
    },
    {
      label: 'Recap',
      kind: 'recap',
      heading: 'Cost depends on what is typed, not on the dictionary',
      text: [
        'Finding a prefix takes as many steps as it has letters. Phone keyboards, search boxes and spell checkers use tries or close relatives of them.',
      ],
      stats: [6, 3],
      scene: trie(['root', 'c', 'a', 'o', 'r', 't', 'w'], { r: 'found', t: 'found', w: 'found' }),
    },
  ],
};
