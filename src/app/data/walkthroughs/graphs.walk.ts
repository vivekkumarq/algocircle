import { SceneEdge, SceneNode, Tone, Walk } from '../../core/models/chapter.models';

const at: Record<string, [number, number]> = {
  A: [0, 95],
  B: [120, 0],
  C: [120, 190],
  D: [250, 0],
  E: [250, 190],
  F: [370, 95],
};
const lines: [string, string][] = [
  ['A', 'B'],
  ['A', 'C'],
  ['B', 'C'],
  ['B', 'D'],
  ['C', 'E'],
  ['D', 'F'],
  ['E', 'F'],
];

/** Stations with their stop counts; lit lines carry a moving dot. */
const map = (stops: Record<string, number>, tone: Record<string, Tone>, lit: string[] = [], path: string[] = []) => ({
  nodes: Object.entries(at).map(
    ([id, [x, y]]): SceneNode => ({
      id,
      x,
      y,
      text: id,
      round: true,
      sub: id in stops ? `${stops[id]} stop${stops[id] === 1 ? '' : 's'}` : undefined,
      tone: tone[id],
    }),
  ),
  edges: lines.map(([a, b]): SceneEdge => {
    const key = `${a}${b}`;
    if (path.includes(key)) return { from: a, to: b, tone: 'found', arrow: true };
    if (lit.includes(key)) return { from: a, to: b, tone: 'active', arrow: true, flow: true };
    return { from: a, to: b };
  }),
});

export const WALK: Walk = {
  title: 'Fewest stops from station A to station F',
  intro: 'A small metro map. Breadth-first search (BFS) spreads out from A in rings: first every station 1 stop away, then 2, then 3. The first time it reaches F is the shortest route.',
  stats: ['Queue', 'Stations reached'],
  learn: [
    { text: 'Why a queue makes the search spread in rings', at: 2 },
    { text: 'Why stations already reached are skipped', at: 3 },
    { text: 'When to use Dijkstra instead', at: 6 },
  ],
  steps: [
    {
      label: 'The setup',
      kind: 'setup',
      heading: 'Six stations, seven lines',
      text: ['Every line takes one stop. You want the route from A to F with the fewest stops.'],
      stats: ['—', 0],
      scene: map({}, {}),
    },
    {
      label: 'Start at A',
      kind: 'step',
      heading: 'A is 0 stops from itself',
      text: ['Put A in the queue. The queue is the to-do list: stations reached but not yet explored.'],
      stats: ['A', 1],
      scene: map({ A: 0 }, { A: 'active' }),
    },
    {
      label: 'Ring 1',
      kind: 'idea',
      heading: 'Explore A: B and C are 1 stop away',
      text: ['Take A off the front of the queue and add every neighbour not seen yet to the back.'],
      key: 'A queue serves first come, first served. So every 1-stop station is explored before any 2-stop one. That is what makes the rings.',
      changes: ['+ B: 1 stop', '+ C: 1 stop'],
      stats: ['B, C', 3],
      scene: map({ A: 0, B: 1, C: 1 }, { A: 'found', B: 'new', C: 'new' }, ['AB', 'AC']),
    },
    {
      label: 'Explore B',
      kind: 'step',
      heading: 'From B: D is 2 stops away',
      text: ['B also connects to C, but C was already reached in 1 stop. A second route there cannot be shorter, so skip it.'],
      changes: ['+ D: 2 stops', '~ C already seen, skipped'],
      stats: ['C, D', 4],
      scene: map({ A: 0, B: 1, C: 1, D: 2 }, { A: 'found', B: 'found', C: 'active', D: 'new' }, ['BD']),
    },
    {
      label: 'Explore C',
      kind: 'step',
      heading: 'From C: E is 2 stops away',
      text: ['The queue now holds the whole second ring: D and E.'],
      changes: ['+ E: 2 stops'],
      stats: ['D, E', 5],
      scene: map({ A: 0, B: 1, C: 1, D: 2, E: 2 }, { A: 'found', B: 'found', C: 'found', E: 'new' }, ['CE']),
    },
    {
      label: 'Reach F',
      kind: 'win',
      heading: 'From D: F, in 3 stops',
      text: ['The first time BFS reaches F, that is the shortest route: A → B → D → F. Follow each station back to whoever discovered it.'],
      stats: ['E, F', 6],
      scene: map({ A: 0, B: 1, C: 1, D: 2, E: 2, F: 3 }, { A: 'found', B: 'found', D: 'found', F: 'found' }, [], ['AB', 'BD', 'DF']),
    },
    {
      label: 'Recap',
      kind: 'recap',
      heading: 'Rings give the shortest route, counted in stops',
      text: [
        'BFS visits each station and each line once: O(V + E). It finds the fewest stops, not the fastest trip. If lines take different times, use Dijkstra\'s algorithm, which always explores the nearest unfinished station next.',
      ],
      stats: ['—', 6],
      scene: map({ A: 0, B: 1, C: 1, D: 2, E: 2, F: 3 }, {}, [], ['AB', 'BD', 'DF']),
    },
  ],
};
