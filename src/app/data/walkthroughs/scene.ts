import { SceneEdge, SceneNode, Tone } from '../../core/models/chapter.models';

/** Centre-to-centre distance between boxes in a row. */
export const GAP = 58;

type ToneOf = (i: number) => Tone | undefined;

/** A row of boxes with ids `c0`, `c1`... (or another prefix), evenly spaced. */
export function row(
  values: readonly (string | number)[],
  opts: {
    x?: number;
    y?: number;
    prefix?: string;
    gap?: number;
    w?: number;
    tone?: ToneOf;
    sub?: (i: number) => string | undefined;
    /** Ids per item instead of prefix + index, so an item keeps its id when it moves. */
    id?: (value: string | number, i: number) => string;
  } = {},
): SceneNode[] {
  const { x = 0, y = 0, prefix = 'c', gap = GAP } = opts;
  return values.map((value, i) => ({
    id: opts.id ? opts.id(value, i) : `${prefix}${i}`,
    x: x + i * gap,
    y,
    text: String(value),
    sub: opts.sub?.(i),
    tone: opts.tone?.(i),
    w: opts.w,
  }));
}

/** Index under each value: 0, 1, 2... */
export const idx = (i: number): string => String(i);

/** Tones by position, with a fallback for everything else. */
export const tones =
  (map: Record<number, Tone>, rest?: Tone): ToneOf =>
  (i) =>
    map[i] ?? rest;

/** Everything outside lo..hi gets `out` (muted by default); inside gets `inside`. */
export const outside =
  (lo: number, hi: number, out: Tone = 'muted', inside?: Tone): ToneOf =>
  (i) =>
    i < lo || i > hi ? out : inside;

/**
 * A binary tree from values in heap order (the children of i sit at 2i+1 and
 * 2i+2), laid out level by level. `null` leaves a gap.
 */
export function tree(
  values: readonly (string | number | null)[],
  opts: {
    width?: number;
    level?: number;
    x?: number;
    y?: number;
    tone?: ToneOf;
    id?: (value: string | number, i: number) => string;
    sub?: (i: number) => string | undefined;
  } = {},
): { nodes: SceneNode[]; edges: SceneEdge[] } {
  const { width = 400, level = 74, x = 0, y = 0 } = opts;
  const ids: (string | undefined)[] = [];
  const nodes: SceneNode[] = [];
  values.forEach((value, i) => {
    if (value === null) return;
    const depth = Math.floor(Math.log2(i + 1));
    const slots = 2 ** depth;
    const id = opts.id ? opts.id(value, i) : `t${i}`;
    ids[i] = id;
    nodes.push({
      id,
      x: x + ((i - (slots - 1) + 0.5) * width) / slots,
      y: y + depth * level,
      text: String(value),
      round: true,
      tone: opts.tone?.(i),
      sub: opts.sub?.(i),
    });
  });
  const edges: SceneEdge[] = [];
  ids.forEach((id, i) => {
    const parent = ids[Math.floor((i - 1) / 2)];
    if (i > 0 && id && parent) edges.push({ from: parent, to: id });
  });
  return { nodes, edges };
}
