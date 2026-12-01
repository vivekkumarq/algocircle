import { SceneNode, Walk } from '../../core/models/chapter.models';
import { row, tones } from './scene';

const addr = (i: number) => String(100 + i * 4);
const memory = (values: string[], map: Parameters<typeof tones>[0] = {}): SceneNode[] =>
  row(values, { w: 52, sub: addr, tone: tones(map) });

const empty = ['?', '?', '?', '?', '?', '?'];
const withAge = ['21', '?', '?', '?', '?', '?'];
const withMarks = ['21', '70', '85', '92', '?', '?'];
const full = ['21', '70', '85', '92', 'true', '?'];

export const WALK: Walk = {
  title: 'Where does a variable actually live?',
  intro: 'Memory is a long row of numbered boxes. Follow a few lines of code and watch which boxes they fill.',
  stats: ['Boxes in use', 'Last step cost'],
  learn: [
    { text: 'What a variable really is', at: 1 },
    { text: 'Why reading any array slot takes one step', at: 3 },
    { text: 'Why arrays cannot simply grow in place', at: 4 },
    { text: 'Why copying a reference does not copy the data', at: 5 },
  ],
  steps: [
    {
      label: 'The setup',
      kind: 'setup',
      heading: 'A street of numbered boxes',
      text: [
        'Each box holds one value and has an address, like a house number. Here every box is 4 bytes wide, so the addresses go 100, 104, 108 and so on.',
        'The question marks are leftovers from whatever ran before. Nothing is "empty" in memory.',
      ],
      stats: [0, '—'],
      scene: { nodes: memory(empty) },
    },
    {
      label: 'A variable',
      kind: 'step',
      heading: '`int age = 21;`',
      text: ['The program picks a free box, writes 21 into it, and remembers that **age** means "box 100". A variable is a name for an address.'],
      changes: ['+ box 100 now holds 21', '+ the name age points at it'],
      stats: [1, '1 write'],
      scene: { nodes: memory(withAge, { 0: 'new' }), tags: [{ id: 'age', on: 'c0', text: 'age' }] },
    },
    {
      label: 'An array',
      kind: 'step',
      heading: '`int[] marks = {70, 85, 92};`',
      text: ['An array takes boxes **side by side**, with no gaps. The name marks only stores where the run starts: 104.'],
      changes: ['+ boxes 104, 108 and 112 hold the marks'],
      stats: [4, '3 writes'],
      scene: {
        nodes: memory(withMarks, { 1: 'new', 2: 'new', 3: 'new' }),
        tags: [
          { id: 'age', on: 'c0', text: 'age' },
          { id: 'marks', on: 'c1', text: 'marks' },
        ],
        spans: [{ id: 'arr', from: 'c1', to: 'c3', text: 'marks[0..2]', tone: 'new' }],
      },
    },
    {
      label: 'Jump to marks[2]',
      kind: 'idea',
      heading: 'Reading `marks[2]` is one sum',
      text: [
        'The computer does not walk along the boxes. It works out the address: start + index × box size. 104 + 2 × 4 = 112, and it reads box 112 directly.',
      ],
      key: 'That sum is why arrays can read any position in one step, whether they hold 3 items or 3 million.',
      stats: [4, '1 read'],
      scene: {
        nodes: memory(withMarks, { 3: 'active' }),
        tags: [
          { id: 'age', on: 'c0', text: 'age' },
          { id: 'marks', on: 'c1', text: 'marks' },
        ],
        spans: [{ id: 'arr', from: 'c1', to: 'c3', text: 'marks[0..2]' }],
        note: '104 + 2 × 4 = 112',
      },
    },
    {
      label: 'It cannot grow',
      kind: 'problem',
      heading: 'Adding a fourth mark',
      text: [
        'Box 116 already belongs to another variable, `done`. The array cannot stretch over it, because its boxes must stay side by side.',
        'So "growing" an array really means finding 4 free boxes somewhere else and copying everything across.',
      ],
      stats: [5, '—'],
      scene: {
        nodes: memory(full, { 4: 'warn' }),
        tags: [
          { id: 'marks', on: 'c1', text: 'marks' },
          { id: 'done', on: 'c4', text: 'done', tone: 'warn' },
        ],
        spans: [{ id: 'arr', from: 'c1', to: 'c3', text: 'marks[0..2]' }],
      },
    },
    {
      label: 'A reference',
      kind: 'step',
      heading: '`int[] b = marks;` copies an address, not the marks',
      text: [
        'Now b and marks both point at box 104. There is still only one set of marks. Change `b[0]` and `marks[0]` changes too.',
      ],
      key: 'Assigning an array (or object) shares it. To get a separate copy you have to ask for one.',
      stats: [5, '1 write'],
      scene: {
        nodes: memory(full, { 1: 'active' }),
        tags: [
          { id: 'marks', on: 'c1', text: 'marks' },
          { id: 'b', on: 'c1', text: 'b', tone: 'new' },
          { id: 'done', on: 'c4', text: 'done' },
        ],
        spans: [{ id: 'arr', from: 'c1', to: 'c3', text: 'one shared array' }],
      },
    },
    {
      label: 'Recap',
      kind: 'recap',
      heading: 'Boxes, addresses and names',
      text: [
        'A variable names a box. An array is a run of boxes, which makes reading by index instant and growing awkward. A reference is an address, so two names can share one thing.',
      ],
      stats: [5, '—'],
      scene: {
        nodes: memory(full),
        tags: [
          { id: 'age', on: 'c0', text: 'age' },
          { id: 'marks', on: 'c1', text: 'marks' },
          { id: 'done', on: 'c4', text: 'done' },
        ],
      },
    },
  ],
};
