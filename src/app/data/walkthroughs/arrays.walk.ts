import { SceneNode, Tone, Walk } from '../../core/models/chapter.models';
import { GAP } from './scene';

/**
 * Seats keyed by name, so a name keeps its box as it moves and the drawing
 * slides it along rather than redrawing it.
 */
const seats = (names: string[], tone: Record<string, Tone> = {}): SceneNode[] =>
  names.map((name, i) => ({
    id: name || `empty${i}`,
    x: i * GAP,
    y: 0,
    w: 54,
    text: name || '·',
    sub: String(i),
    tone: name ? tone[name] : 'muted',
  }));

const chen = (tone: Tone, y = -92): SceneNode => ({ id: 'Chen', x: 2 * GAP, y, w: 54, text: 'Chen', tone });

export const WALK: Walk = {
  title: 'A new student joins the class register',
  intro: 'An array keeps its items side by side in numbered slots. That makes some jobs instant and others surprisingly heavy.',
  stats: ['Reads', 'Names moved'],
  learn: [
    { text: 'Why reading by index takes one step', at: 1 },
    { text: 'Why inserting in the middle moves everything after it', at: 3 },
    { text: 'Which jobs arrays are good and bad at', at: 6 },
  ],
  steps: [
    {
      label: 'The setup',
      kind: 'setup',
      heading: 'Six slots, four names',
      text: ['The register is kept in alphabetical order, with two free slots at the end.'],
      stats: [0, 0],
      scene: { nodes: seats(['Asha', 'Bala', 'Dev', 'Esha', '', '']) },
    },
    {
      label: 'Read slot 2',
      kind: 'step',
      heading: 'Who is in slot 2? One step.',
      text: [
        'The computer does not count along the slots. It works out where slot 2 lives and reads it directly. Same cost for slot 2 or slot 2 million.',
      ],
      stats: [1, 0],
      scene: {
        nodes: seats(['Asha', 'Bala', 'Dev', 'Esha', '', ''], { Dev: 'active' }),
        tags: [{ id: 'i', on: 'Dev', text: 'i = 2' }],
      },
    },
    {
      label: 'Chen arrives',
      kind: 'problem',
      heading: 'Chen belongs between Bala and Dev',
      text: ['Alphabetically Chen goes in slot 2. But Dev is sitting there, and an array has no gaps to squeeze into.'],
      stats: [1, 0],
      scene: {
        nodes: [...seats(['Asha', 'Bala', 'Dev', 'Esha', '', '']), chen('new')],
        tags: [{ id: 'want', on: 'Dev', text: 'Chen goes here', below: true, tone: 'new' }],
      },
    },
    {
      label: 'Shift Esha',
      kind: 'step',
      heading: 'Make room, starting from the back',
      text: ['Esha moves from slot 3 to slot 4. You start at the back so nobody gets overwritten.'],
      changes: ['~ Esha: slot 3 → 4'],
      stats: [1, 1],
      scene: { nodes: [...seats(['Asha', 'Bala', 'Dev', '', 'Esha', ''], { Esha: 'active' }), chen('new')] },
    },
    {
      label: 'Shift Dev',
      kind: 'step',
      heading: 'Then Dev moves along',
      text: ['Dev goes from slot 2 to slot 3. Slot 2 is finally free.'],
      changes: ['~ Dev: slot 2 → 3'],
      stats: [1, 2],
      scene: { nodes: [...seats(['Asha', 'Bala', '', 'Dev', 'Esha', ''], { Dev: 'active' }), chen('new')] },
    },
    {
      label: 'Chen sits',
      kind: 'win',
      heading: 'Chen drops into slot 2',
      text: ['Done, and the register is still in order. It took one write for Chen and two moves to make room.'],
      changes: ['+ Chen in slot 2'],
      stats: [1, 2],
      scene: { nodes: seats(['Asha', 'Bala', 'Chen', 'Dev', 'Esha', ''], { Chen: 'found' }) },
    },
    {
      label: 'Recap',
      kind: 'recap',
      heading: 'Reads are instant, middle inserts are not',
      text: [
        'Here two names moved. Put someone at the front of a list of a million and a million names move. That is O(n).',
        'Adding at the end is cheap because nothing has to shift, which is why lists in most languages grow at the back.',
      ],
      key: 'Arrays: O(1) to read any slot, O(n) to insert or delete in the middle.',
      stats: [1, 2],
      scene: { nodes: seats(['Asha', 'Bala', 'Chen', 'Dev', 'Esha', '']) },
    },
  ],
};
