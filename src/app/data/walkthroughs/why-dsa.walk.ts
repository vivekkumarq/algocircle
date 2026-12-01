import { Walk } from '../../core/models/chapter.models';
import { row, tones } from './scene';

const parts = ['A–C', 'D–F', 'G–I', 'J–L', 'M–O', 'P–R', 'S–T', 'U–Z'];
const book = (map: Parameters<typeof tones>[0], rest?: Parameters<typeof tones>[1]) =>
  row(parts, { w: 52, tone: tones(map, rest) });

export const WALK: Walk = {
  title: 'Find "Sharma" in a 1,000-page phone book',
  intro: 'Same book, two ways to search it. One takes hundreds of page turns, the other takes ten. That gap is what this whole course is about.',
  stats: ['Pages opened', 'Pages left to search'],
  learn: [
    { text: 'What an algorithm is, in plain terms', at: 0 },
    { text: 'Why opening in the middle wins', at: 2 },
    { text: 'How the step count barely grows with size', at: 6 },
  ],
  steps: [
    {
      label: 'The setup',
      kind: 'setup',
      heading: 'A thick book, one name',
      text: [
        'The book has 1,000 pages sorted A to Z. You need the number for **Sharma**. The drawing groups the pages by first letter.',
      ],
      stats: [0, '1,000'],
      scene: { nodes: book({}) },
    },
    {
      label: 'Page by page',
      kind: 'try',
      heading: 'Start at page 1 and keep turning',
      text: [
        'It works, and it is how most people search a messy drawer. But S is near the back, so you turn about 800 pages before you get there.',
      ],
      stats: ['~800', '—'],
      scene: {
        nodes: book({ 0: 'active', 1: 'active', 2: 'active', 3: 'active', 4: 'active', 5: 'active' }),
        tags: [{ id: 'you', on: 'c5', text: 'still turning…' }],
        note: 'A… B… C… … R… about 800 pages later: S',
      },
    },
    {
      label: 'Open the middle',
      kind: 'idea',
      heading: 'Open it in the middle instead',
      text: [
        'Page 500 lands on names starting with **M**. Sharma comes after M, so the whole first half cannot contain it. One look, 500 pages gone.',
      ],
      key: 'The book is sorted. That one fact lets a single look throw away half of what is left.',
      stats: [1, 500],
      scene: {
        nodes: book({ 0: 'muted', 1: 'muted', 2: 'muted', 3: 'muted', 4: 'active' }),
        tags: [{ id: 'you', on: 'c4', text: 'page 500' }],
        spans: [{ id: 'left', from: 'c5', to: 'c7', text: 'Sharma is in here' }],
      },
    },
    {
      label: 'Halve again',
      kind: 'step',
      heading: 'Middle of what is left',
      text: ['Page 750 shows names starting with **R**. Sharma is still further on, so drop everything up to R.'],
      stats: [2, 250],
      scene: {
        nodes: book({ 5: 'active', 6: 'idle', 7: 'idle' }, 'muted'),
        tags: [{ id: 'you', on: 'c5', text: 'page 750' }],
        spans: [{ id: 'left', from: 'c6', to: 'c7', text: 'Sharma is in here' }],
      },
    },
    {
      label: 'And again',
      kind: 'step',
      heading: 'Page 875 says T, so go back a bit',
      text: ['T comes after S, so this time the back part goes. Only the S–T pages are left, about 125 of them.'],
      stats: [3, 125],
      scene: {
        nodes: book({ 6: 'idle', 7: 'active' }, 'muted'),
        tags: [{ id: 'you', on: 'c7', text: 'page 875' }],
        spans: [{ id: 'left', from: 'c6', to: 'c6', text: 'Sharma is in here' }],
      },
    },
    {
      label: 'Found it',
      kind: 'win',
      heading: 'Seven more halvings and there it is',
      text: ['125, 63, 32, 16, 8, 4, 2, 1. Ten openings in total and your finger is on Sharma.'],
      stats: [10, 1],
      scene: {
        nodes: book({ 6: 'found' }, 'muted'),
        tags: [{ id: 'you', on: 'c6', text: 'Sharma' }],
      },
    },
    {
      label: 'Recap',
      kind: 'recap',
      heading: 'Same book, 10 looks instead of 800',
      text: [
        'Double the book to 2,000 pages and halving needs just one more look. A million pages takes about 20. Page by page would take hundreds of thousands.',
        'Nothing about the data changed. Only the method did. Choosing the method is what data structures and algorithms are for.',
      ],
      key: 'An algorithm is just a method. A good one makes big inputs feel small.',
      stats: [10, 1],
      scene: { nodes: book({ 6: 'found' }, 'muted'), note: '1,000 pages → 10 looks · 1,000,000 pages → 20 looks' },
    },
  ],
};
