import { SceneEdge, SceneNode, Tone, Walk } from '../../core/models/chapter.models';

const pairs = ['48, 18', '18, 12', '12, 6', '6, 0'];
const chain = (shown: number, tone: (i: number) => Tone | undefined): SceneNode[] =>
  pairs.slice(0, shown).map((text, i) => ({ id: `p${i}`, x: i * 112, y: 0, w: 80, text, sub: i ? `step ${i}` : 'start', tone: tone(i) }));
const links = (shown: number): SceneEdge[] =>
  pairs.slice(1, shown).map((_, i) => ({ from: `p${i}`, to: `p${i + 1}`, arrow: true, text: 'mod' }));

export const WALK: Walk = {
  title: 'The biggest square tile for a 48 × 18 floor',
  intro: 'You want square tiles that cover the floor exactly, with no cutting. The side of the tile is the greatest common divisor (GCD). Euclid found a shortcut 2,300 years ago.',
  stats: ['Steps', 'Tile size'],
  learn: [
    { text: 'What a GCD means in real life', at: 0 },
    { text: 'Why a remainder can replace the bigger number', at: 2 },
    { text: 'Why the method stays fast for huge numbers', at: 6 },
  ],
  steps: [
    {
      label: 'The setup',
      kind: 'setup',
      heading: 'A 48 cm by 18 cm floor',
      text: ['The tile has to divide 48 and 18 exactly. The biggest such number is the GCD of 48 and 18.'],
      stats: [0, '?'],
      scene: { nodes: chain(1, () => 'active') },
    },
    {
      label: 'Try every size',
      kind: 'try',
      heading: 'Try 18, then 17, then 16…',
      text: [
        'Count down from the smaller side until a size divides both. You get there at 6, after 13 tries. Fine here. Hopeless for numbers with 15 digits.',
      ],
      stats: [13, 6],
      scene: { nodes: chain(1, () => 'active'), note: '18? 17? 16? … 7? 6 ✓ (13 tries)' },
    },
    {
      label: 'Use the remainder',
      kind: 'idea',
      heading: 'Any tile that fits 48 and 18 also fits what is left over',
      text: [
        'Lay 18 cm tiles along the 48 cm side: two fit, and 12 cm is left. A tile that fits both 48 and 18 must also fit that 12. So the problem shrinks to 18 and 12.',
      ],
      key: 'gcd(a, b) = gcd(b, a mod b). Same answer, smaller numbers.',
      stats: [1, '?'],
      scene: { nodes: chain(2, (i) => (i === 1 ? 'active' : 'muted')), edges: links(2), note: '48 mod 18 = 12' },
    },
    {
      label: '18 and 12',
      kind: 'step',
      heading: '18 mod 12 = 6',
      text: ['Same move again: one 12 fits into 18, leaving 6. Now it is 12 and 6.'],
      stats: [2, '?'],
      scene: { nodes: chain(3, (i) => (i === 2 ? 'active' : 'muted')), edges: links(3) },
    },
    {
      label: '12 and 6',
      kind: 'step',
      heading: '12 mod 6 = 0',
      text: ['6 fits into 12 exactly. The remainder is 0, which is the signal to stop.'],
      stats: [3, '?'],
      scene: { nodes: chain(4, (i) => (i === 3 ? 'active' : 'muted')), edges: links(4) },
    },
    {
      label: 'The answer',
      kind: 'win',
      heading: '6 cm tiles',
      text: ['When the remainder hits 0, the other number is the GCD: 6. The floor takes 8 × 3 = 24 tiles.'],
      stats: [3, '6 cm'],
      scene: { nodes: chain(4, (i) => (i === 3 ? 'found' : 'muted')), edges: links(4), note: 'gcd(48, 18) = 6' },
    },
    {
      label: 'Recap',
      kind: 'recap',
      heading: '3 steps instead of 13',
      text: [
        'Remainders shrink fast: at least by half every two steps. Even two 18-digit numbers need fewer than 100 steps. Fractions, cryptography and calendar maths all lean on this.',
      ],
      stats: [3, '6 cm'],
      scene: { nodes: chain(4, (i) => (i === 3 ? 'found' : undefined)), edges: links(4) },
    },
  ],
};
