import { SceneSpan, Tone, Walk } from '../../core/models/chapter.models';
import { row } from './scene';

const sales = [4, 2, 7, 1, 8, 3, 5];
/** Days before the window are greyed, the window's newest day is highlighted. */
const days = (lo: number, hi: number, fresh?: number, inside: Tone = 'active') =>
  row(sales, {
    sub: (i) => `day ${i + 1}`,
    tone: (i) => (i < lo ? 'muted' : i > hi ? undefined : i === fresh ? 'new' : inside),
  });
const win = (lo: number, text: string, tone: Tone = 'active'): SceneSpan[] => [
  { id: 'w', from: `c${lo}`, to: `c${lo + 2}`, text, tone },
];

export const WALK: Walk = {
  title: 'Your best 3 days of sales in a row',
  intro: 'Seven days of sales, and you want the strongest 3-day stretch. The trick is to slide a window along instead of adding up every stretch from scratch.',
  stats: ['Window total', 'Best so far', 'Numbers touched'],
  learn: [
    { text: 'Why re-adding every window wastes work', at: 1 },
    { text: 'How to update a total in two moves', at: 2 },
    { text: 'How to spot a sliding-window problem', at: 7 },
  ],
  steps: [
    {
      label: 'The setup',
      kind: 'setup',
      heading: 'A week of sales',
      text: ['Sales per day: 4, 2, 7, 1, 8, 3, 5. Which three days in a row add up to the most?'],
      stats: ['—', '—', 0],
      scene: { nodes: days(0, -1) },
    },
    {
      label: 'First window',
      kind: 'try',
      heading: 'Add up days 1 to 3',
      text: ['4 + 2 + 7 = 13. That is the only window you add up in full.'],
      stats: [13, 13, 3],
      scene: { nodes: days(0, 2), spans: win(0, 'total 13') },
    },
    {
      label: 'Slide once',
      kind: 'idea',
      heading: 'Slide, do not restart',
      text: [
        'Moving one day to the right changes only two things: day 4 comes in and day 1 drops out. So the new total is 13 + 1 − 4 = 10.',
      ],
      key: 'Each slide costs one addition and one subtraction, however wide the window is.',
      changes: ['+ day 4 (1) comes in', '- day 1 (4) drops out'],
      stats: [10, 13, 5],
      scene: { nodes: days(1, 3, 3), spans: win(1, 'total 10') },
    },
    {
      label: 'New best',
      kind: 'step',
      heading: '10 + 8 − 2 = 16',
      text: ['Day 5 sold well. 16 beats 13, so it becomes the best so far.'],
      changes: ['+ day 5 (8) comes in', '- day 2 (2) drops out', '~ best: 13 → 16'],
      stats: [16, 16, 7],
      scene: { nodes: days(2, 4, 4), spans: win(2, 'total 16') },
    },
    {
      label: 'Slide',
      kind: 'step',
      heading: '16 + 3 − 7 = 12',
      text: ['Losing day 3 hurts. 12 is not a new best.'],
      stats: [12, 16, 9],
      scene: { nodes: days(3, 5, 5), spans: win(3, 'total 12') },
    },
    {
      label: 'Last slide',
      kind: 'step',
      heading: '12 + 5 − 1 = 16',
      text: ['A tie with the best, not better. The window has reached the end of the week.'],
      stats: [16, 16, 11],
      scene: { nodes: days(4, 6, 6), spans: win(4, 'total 16') },
    },
    {
      label: 'The answer',
      kind: 'win',
      heading: 'Days 3 to 5: 16 in sales',
      text: ['The first window that hit 16 wins. Every number was touched at most twice: once coming in, once going out.'],
      stats: [16, 16, 11],
      scene: { nodes: days(2, 4, undefined, 'found'), spans: win(2, 'best: 16', 'found') },
    },
    {
      label: 'Recap',
      kind: 'recap',
      heading: 'About 700 steps instead of about 10,000',
      text: [
        'Take a year of sales and a 30-day window. Adding every window from scratch is about 336 × 30 ≈ 10,000 additions. Sliding is about 30 + 335 × 2 ≈ 700.',
      ],
      key: 'If the next answer overlaps the last one, update it instead of rebuilding it. Look for "contiguous", "in a row" or "substring" in the question.',
      stats: [16, 16, 11],
      scene: { nodes: days(2, 4, undefined, 'found'), spans: win(2, 'best: 16', 'found') },
    },
  ],
};
