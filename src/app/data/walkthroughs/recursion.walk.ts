import { SceneEdge, SceneNode, Tone, Walk } from '../../core/models/chapter.models';

/** One frame per call, stacked upwards like plates. */
const frame = (n: number, sub: string, tone?: Tone): SceneNode => ({
  id: `f${n}`,
  x: 0,
  y: (n - 4) * 84,
  w: 168,
  text: `fact(${n})`,
  sub,
  tone,
});
const call = (n: number): SceneEdge => ({ from: `f${n}`, to: `f${n - 1}`, arrow: true, text: 'asks' });
const back = (n: number, value: number): SceneEdge => ({ from: `f${n}`, to: `f${n + 1}`, arrow: true, flow: true, text: `returns ${value}`, tone: 'found' });

export const WALK: Walk = {
  title: 'Work out 4! by asking a smaller question',
  intro: '4! means 4 × 3 × 2 × 1. Recursion solves it by saying "4! is just 4 × 3!" and letting a smaller copy of itself handle the rest.',
  stats: ['Calls waiting', 'Answer'],
  learn: [
    { text: 'How each call waits for a smaller one', at: 1 },
    { text: 'Why every recursion needs a base case', at: 3 },
    { text: 'How answers travel back down the stack', at: 5 },
  ],
  steps: [
    {
      label: 'The call',
      kind: 'setup',
      heading: 'fact(4) gets called',
      text: ['It cannot answer yet. It needs fact(3) first, so it asks for it and waits.'],
      stats: [1, '?'],
      scene: { nodes: [frame(4, '4 × fact(3) = ?', 'active')] },
    },
    {
      label: 'fact(3)',
      kind: 'step',
      heading: 'fact(3) asks for fact(2)',
      text: ['A new frame goes on top of the stack. fact(4) is still there, paused halfway through its line of code.'],
      changes: ['+ frame for fact(3)'],
      stats: [2, '?'],
      scene: { nodes: [frame(4, 'waiting…'), frame(3, '3 × fact(2) = ?', 'active')], edges: [call(4)] },
    },
    {
      label: 'fact(2)',
      kind: 'step',
      heading: 'fact(2) asks for fact(1)',
      text: ['Three calls are now waiting on each other, each one remembering where it stopped.'],
      changes: ['+ frame for fact(2)'],
      stats: [3, '?'],
      scene: {
        nodes: [frame(4, 'waiting…'), frame(3, 'waiting…'), frame(2, '2 × fact(1) = ?', 'active')],
        edges: [call(4), call(3)],
      },
    },
    {
      label: 'Base case',
      kind: 'idea',
      heading: 'fact(1) just knows: it is 1',
      text: ['No more asking. This is the **base case**, a question small enough to answer straight away.'],
      key: 'Without a base case the calls never stop. The stack fills up and the program crashes with a stack overflow.',
      stats: [4, '?'],
      scene: {
        nodes: [frame(4, 'waiting…'), frame(3, 'waiting…'), frame(2, 'waiting…'), frame(1, 'returns 1', 'found')],
        edges: [call(4), call(3), call(2)],
      },
    },
    {
      label: 'Back to fact(2)',
      kind: 'step',
      heading: 'fact(2) gets its answer: 2 × 1 = 2',
      text: ['fact(1) hands back 1 and its frame is removed. fact(2) picks up exactly where it paused.'],
      changes: ['- frame for fact(1)', '~ fact(2) = 2'],
      stats: [3, '?'],
      scene: {
        nodes: [frame(4, 'waiting…'), frame(3, 'waiting…'), frame(2, '2 × 1 = 2', 'found'), frame(1, 'done', 'muted')],
        edges: [call(4), call(3), back(1, 1)],
      },
    },
    {
      label: 'Back to fact(3)',
      kind: 'step',
      heading: 'fact(3) = 3 × 2 = 6',
      text: ['The answers flow back down the stack, one frame at a time.'],
      changes: ['- frame for fact(2)', '~ fact(3) = 6'],
      stats: [2, '?'],
      scene: {
        nodes: [frame(4, 'waiting…'), frame(3, '3 × 2 = 6', 'found'), frame(2, 'done', 'muted')],
        edges: [call(4), back(2, 2)],
      },
    },
    {
      label: 'fact(4) = 24',
      kind: 'win',
      heading: '4 × 6 = 24',
      text: ['The first call finally finishes, and the stack is empty again.'],
      stats: [1, 24],
      scene: { nodes: [frame(4, '4 × 6 = 24', 'found'), frame(3, 'done', 'muted')], edges: [back(3, 6)] },
    },
    {
      label: 'Recap',
      kind: 'recap',
      heading: 'Trust the smaller call',
      text: [
        'Write the base case, then assume the smaller call works and do your one bit of work on top of it. Each waiting call costs a stack frame, so very deep recursion (tens of thousands of levels) can overflow. Python stops at about 1,000 by default.',
      ],
      stats: [0, 24],
      scene: { nodes: [frame(4, '= 24', 'found')] },
    },
  ],
};
