import { SceneEdge, SceneNode, SceneTag, Walk } from '../../core/models/chapter.models';
import { row, tones } from './scene';

const text = (s: string, map: Parameters<typeof tones>[0] = {}, rest?: Parameters<typeof tones>[1]) =>
  row([...s], { tone: tones(map, rest) });
/** The stack, drawn left (bottom) to right (top), under the input. */
const stack = (items: string, tone: Parameters<typeof tones>[0] = {}): SceneNode[] =>
  row([...items], { y: 120, prefix: 's', x: 29, tone: tones(tone) });
const top = (items: string): SceneTag[] =>
  items.length ? [{ id: 'top', on: `s${items.length - 1}`, text: 'top', below: true, tone: 'idle' }] : [];
const push = (from: number, to: number): SceneEdge => ({ from: `c${from}`, to: `s${to}`, arrow: true, flow: true, text: 'push' });

export const WALK: Walk = {
  title: 'Are the brackets in {[()]} balanced?',
  intro: 'Every code editor checks this as you type. A stack does the job in one pass: openers go on, closers take them off.',
  stats: ['On the stack', 'Verdict'],
  learn: [
    { text: 'Why a stack fits anything nested', at: 3 },
    { text: 'How a mismatch is caught on the spot', at: 6 },
    { text: 'When you want a queue instead', at: 7 },
  ],
  steps: [
    {
      label: 'The setup',
      kind: 'setup',
      heading: 'Six brackets to check',
      text: ['Balanced means every opener has a matching closer, and they close in the right order.'],
      stats: [0, '?'],
      scene: { nodes: [...text('{[()]}')], note: 'stack: empty' },
    },
    {
      label: 'Push {',
      kind: 'step',
      heading: 'An opener goes on the stack',
      text: ['{ cannot be matched yet, so it waits on the stack.'],
      stats: [1, '?'],
      scene: { nodes: [...text('{[()]}', { 0: 'active' }), ...stack('{', { 0: 'new' })], edges: [push(0, 0)], tags: top('{') },
    },
    {
      label: 'Push [ and (',
      kind: 'step',
      heading: 'Two more openers pile up',
      text: ['[ goes on top of {, and ( goes on top of [. The most recent opener is always on top.'],
      stats: [3, '?'],
      scene: {
        nodes: [...text('{[()]}', { 0: 'muted', 1: 'active', 2: 'active' }), ...stack('{[(', { 2: 'new' })],
        edges: [push(2, 2)],
        tags: top('{[('),
      },
    },
    {
      label: ') matches (',
      kind: 'idea',
      heading: 'A closer must match the top',
      text: [') arrives. The top of the stack is (, a match, so pop it off.'],
      key: 'The last bracket opened is the first one that must close. Last in, first out. That is exactly what a stack does.',
      changes: ['- ( popped'],
      stats: [2, '?'],
      scene: {
        nodes: [...text('{[()]}', { 0: 'muted', 1: 'muted', 2: 'found', 3: 'found' }), ...stack('{[')],
        tags: top('{['),
      },
    },
    {
      label: 'Close the rest',
      kind: 'step',
      heading: '] pops [, } pops {',
      text: ['Each closer finds its partner on top.'],
      changes: ['- [ popped', '- { popped'],
      stats: [0, '?'],
      scene: { nodes: [...text('{[()]}', {}, 'found')], note: 'stack: empty' },
    },
    {
      label: 'Balanced',
      kind: 'win',
      heading: 'Input done, stack empty: balanced',
      text: ['Both conditions hold: no closer was ever mismatched, and nothing is left waiting on the stack.'],
      stats: [0, 'balanced'],
      scene: { nodes: [...text('{[()]}', {}, 'found')], note: 'stack: empty ✓' },
    },
    {
      label: 'A bad one',
      kind: 'problem',
      heading: 'Now try {[(])}',
      text: ['After {, [ and ( go on, the next character is ]. But the top is (. They do not match, so stop right there: unbalanced. No need to read the rest.'],
      stats: [3, 'unbalanced'],
      scene: {
        nodes: [...text('{[(])}', { 0: 'muted', 1: 'muted', 2: 'muted', 3: 'warn' }), ...stack('{[(', { 2: 'warn' })],
        edges: [{ from: 'c3', to: 's2', arrow: true, text: '] ≠ (', tone: 'warn' }],
        tags: top('{[('),
      },
    },
    {
      label: 'Recap',
      kind: 'recap',
      heading: 'Stack: last in, first out',
      text: [
        'Stacks fit anything nested or undoable: brackets, the undo button, the browser back button, function calls.',
        'A **queue** is the opposite, first in, first out, like a ticket line. Use it when order of arrival matters: print jobs, message queues, breadth-first search.',
      ],
      stats: [0, 'balanced'],
      scene: { nodes: [...text('{[()]}', {}, 'found')] },
    },
  ],
};
