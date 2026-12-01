import { SceneNode, Walk } from '../../core/models/chapter.models';
import { row, tones } from './scene';

const letters = ['e', 'i', 'l', 'n', 's', 't'];
/** The tally: one box per letter, showing how many are still unmatched. */
const tally = (counts: number[], map: Parameters<typeof tones>[0] = {}, rest?: Parameters<typeof tones>[1]) =>
  row(letters, { y: 112, prefix: 'k', sub: (i) => `× ${counts[i]}`, tone: tones(map, rest) });
const word = (w: string, map: Parameters<typeof tones>[0] = {}, rest?: Parameters<typeof tones>[1]) =>
  row([...w], { tone: tones(map, rest) });

const copies: SceneNode[] = ['h', 'he', 'hel', 'hell', 'hello'].map((text, i) => ({
  id: `copy${i}`,
  x: i * 72,
  y: 0,
  w: 62,
  text,
  sub: `${i + 1} written`,
  tone: i === 4 ? 'warn' : 'muted',
}));

export const WALK: Walk = {
  title: 'Are "listen" and "silent" made of the same letters?',
  intro: 'Two words are anagrams when they use exactly the same letters. Here is a quick, clean way to check, plus one trap that makes string code slow.',
  stats: ['Letters read', 'Tallies at zero'],
  learn: [
    { text: 'Why counting beats sorting for anagrams', at: 2 },
    { text: 'How a small array works as a letter counter', at: 4 },
    { text: 'Why `s += c` in a loop is slow', at: 6 },
  ],
  steps: [
    {
      label: 'The setup',
      kind: 'setup',
      heading: 'Two six-letter words',
      text: ['Same length is a good start, but it proves nothing. "listen" and "litter" are both six letters too.'],
      stats: [0, '—'],
      scene: { nodes: word('listen'), note: 'listen  vs  silent' },
    },
    {
      label: 'Sort both',
      kind: 'try',
      heading: 'Sort both words and compare',
      text: ['Sorted, both become "eilnst", so they match. It works, but sorting costs O(n log n) and you do it twice.'],
      stats: [12, '—'],
      scene: { nodes: word('eilnst'), note: 'listen → eilnst · silent → eilnst' },
    },
    {
      label: 'Count letters',
      kind: 'idea',
      heading: 'Tally the first word instead',
      text: ['Walk through "listen" once and add 1 to a tally for each letter. Every letter shows up once.'],
      key: 'A tally for lowercase letters is just an array of 26 numbers. Letter c goes in slot `c - \'a\'`.',
      stats: [6, '0 of 6'],
      scene: {
        nodes: [...word('listen', {}, 'active'), ...tally([1, 1, 1, 1, 1, 1], {}, 'new')],
      },
    },
    {
      label: 'Subtract s, i, l',
      kind: 'step',
      heading: 'Now take "silent" away, one letter at a time',
      text: ['s, i and l each knock their tally down to 0.'],
      changes: ['~ s: 1 → 0', '~ i: 1 → 0', '~ l: 1 → 0'],
      stats: [9, '3 of 6'],
      scene: {
        nodes: [...word('silent', { 0: 'muted', 1: 'muted', 2: 'active' }), ...tally([1, 0, 0, 1, 0, 1], { 1: 'found', 2: 'found', 4: 'found' })],
        edges: [{ from: 'c2', to: 'k2', arrow: true, flow: true, text: '−1' }],
      },
    },
    {
      label: 'Subtract e, n, t',
      kind: 'step',
      heading: 'e, n and t finish the job',
      text: ['Every tally is back to 0. If any tally had gone below 0, or stayed above it, the words would differ.'],
      stats: [12, '6 of 6'],
      scene: {
        nodes: [...word('silent', {}, 'muted'), ...tally([0, 0, 0, 0, 0, 0], {}, 'found')],
      },
    },
    {
      label: 'Anagram',
      kind: 'win',
      heading: 'All zero: they are anagrams',
      text: ['Twelve letters read, one pass over each word. That is O(n), with a fixed 26-slot array as the only extra memory.'],
      stats: [12, '6 of 6'],
      scene: { nodes: [...word('silent', {}, 'found'), ...tally([0, 0, 0, 0, 0, 0], {}, 'found')] },
    },
    {
      label: 'The += trap',
      kind: 'problem',
      heading: 'Building a string with += copies it every time',
      text: [
        'In Java, Python and JavaScript a string cannot be changed in place. `s += c` makes a brand new string and copies every letter so far. Five letters means 1 + 2 + 3 + 4 + 5 letters written.',
        'For a 100,000-letter result that is about 5 billion copies. Collect the pieces in a list (or a StringBuilder) and join once at the end.',
      ],
      stats: [15, '—'],
      scene: { nodes: copies, note: '1 + 2 + 3 + 4 + 5 = 15 letters written for a 5-letter word' },
    },
    {
      label: 'Recap',
      kind: 'recap',
      heading: 'Treat strings as arrays of letters',
      text: ['Counting letters in a small array solves anagrams, "first unique letter" and many more in one pass. When building strings, join once instead of adding piece by piece.'],
      stats: [12, '6 of 6'],
      scene: { nodes: [...word('silent', {}, 'found'), ...tally([0, 0, 0, 0, 0, 0])] },
    },
  ],
};
