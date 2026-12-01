import { SceneNode, Tone, Walk } from '../../core/models/chapter.models';

const coins = (values: number[], tone: Record<number, Tone> = {}): SceneNode[] =>
  values.map((v, i) => ({ id: `d${i}`, x: 29 + i * 66, y: 0, text: `₹${v}`, round: true, tone: tone[i] }));
const paid = (values: number[], tone: Tone = 'new'): SceneNode[] =>
  values.map((v, i) => ({ id: `p${i}`, x: 29 + i * 66, y: 116, text: `₹${v}`, round: true, tone }));

const purse = [20, 10, 5, 2, 1];

export const WALK: Walk = {
  title: 'Pay ₹48 with as few coins as possible',
  intro: 'A greedy algorithm makes the choice that looks best right now and never goes back. Sometimes that is exactly right. Sometimes it walks into a trap.',
  stats: ['Still to pay', 'Coins used'],
  learn: [
    { text: 'What "greedy" means: best move now, no regrets', at: 1 },
    { text: 'Why it works for everyday coins', at: 5 },
    { text: 'How one odd coin set breaks it', at: 6 },
  ],
  steps: [
    {
      label: 'The setup',
      kind: 'setup',
      heading: 'Coins of 20, 10, 5, 2 and 1',
      text: ['You owe ₹48 and have plenty of each coin. What is the smallest number of coins that adds up to 48?'],
      stats: ['₹48', 0],
      scene: { nodes: coins(purse) },
    },
    {
      label: 'Take ₹20',
      kind: 'idea',
      heading: 'Always take the biggest coin that still fits',
      text: ['20 fits into 48. Take it. 28 left.'],
      key: 'Greedy means: make the best-looking choice now and never undo it.',
      stats: ['₹28', 1],
      scene: { nodes: [...coins(purse, { 0: 'active' }), ...paid([20])] },
    },
    {
      label: 'Another ₹20',
      kind: 'step',
      heading: '20 still fits into 28',
      text: ['Take another. 8 left.'],
      stats: ['₹8', 2],
      scene: { nodes: [...coins(purse, { 0: 'active' }), ...paid([20, 20])] },
    },
    {
      label: 'Then ₹5',
      kind: 'step',
      heading: '20 and 10 are too big now, 5 fits',
      text: ['Skip the coins that do not fit. Take 5. 3 left.'],
      stats: ['₹3', 3],
      scene: { nodes: [...coins(purse, { 0: 'muted', 1: 'muted', 2: 'active' }), ...paid([20, 20, 5])] },
    },
    {
      label: '₹2 and ₹1',
      kind: 'step',
      heading: 'A 2, then a 1',
      text: ['3 takes a 2 and then a 1. Nothing left to pay.'],
      stats: ['₹0', 5],
      scene: { nodes: [...coins(purse, { 0: 'muted', 1: 'muted', 2: 'muted', 3: 'active', 4: 'active' }), ...paid([20, 20, 5, 2, 1])] },
    },
    {
      label: '5 coins',
      kind: 'win',
      heading: '20 + 20 + 5 + 2 + 1',
      text: ['Five coins, and you cannot do better. With coin sets like the rupee or the dollar, greedy is always optimal, and it is very fast.'],
      stats: ['₹0', 5],
      scene: { nodes: [...coins(purse), ...paid([20, 20, 5, 2, 1], 'found')] },
    },
    {
      label: 'The trap',
      kind: 'problem',
      heading: 'Now use coins 4, 3 and 1 to pay 6',
      text: [
        'Greedy grabs the 4 (biggest that fits), then 1, then 1: three coins. But 3 + 3 is only two. Taking the 4 looked good and ruined the rest.',
      ],
      stats: ['₹0', 3],
      scene: { nodes: [...coins([4, 3, 1], { 0: 'warn' }), ...paid([4, 1, 1], 'warn')], note: 'greedy: 4 + 1 + 1 · best: 3 + 3' },
    },
    {
      label: 'Recap',
      kind: 'recap',
      heading: 'Fast, simple, and only sometimes right',
      text: [
        'Use greedy when you can argue that the best choice now never blocks a better answer later: scheduling meetings by end time, Huffman codes, rupee coins. When you cannot argue that, reach for dynamic programming.',
      ],
      stats: ['₹0', 5],
      scene: { nodes: [...coins(purse), ...paid([20, 20, 5, 2, 1], 'found')] },
    },
  ],
};
