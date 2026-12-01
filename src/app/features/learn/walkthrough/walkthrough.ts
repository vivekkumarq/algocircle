import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  computed,
  inject,
  input,
  linkedSignal,
  signal,
} from '@angular/core';
import { Scene, SceneNode, Tone, Walk, WalkKind } from '../../../core/models/chapter.models';
import { Icon } from '../../../shared/components/icon/icon';
import { RichPipe } from '../../../shared/pipes/rich.pipe';

const BOX_W = 48;
const BOX_H = 44;
const R = 24;
/** Seconds each step stays up when the walkthrough plays itself. */
const PLAY_MS = 5200;

const KIND: Record<WalkKind, string> = {
  setup: 'The setup',
  try: 'First try',
  problem: 'Problem',
  idea: 'The trick',
  step: 'Step',
  win: 'Got it',
  recap: 'Recap',
};

const LEGEND: Partial<Record<Tone, string>> = {
  active: 'looking at',
  new: 'just changed',
  found: 'answer / done',
  warn: 'problem',
  muted: 'ruled out',
};

type Placed = SceneNode & { hw: number; hh: number };

/** Positions for everything in a scene: edges trimmed to the shapes, tags stacked. */
function place(scene: Scene) {
  const at = new Map<string, Placed>(
    scene.nodes.map((n) => [
      n.id,
      { ...n, hw: n.round ? R : (n.w ?? BOX_W) / 2, hh: n.round ? R : BOX_H / 2 },
    ]),
  );

  const edges = (scene.edges ?? []).flatMap((e) => {
    const a = at.get(e.from);
    const b = at.get(e.to);
    if (!a || !b) return [];
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const len = Math.hypot(dx, dy) || 1;
    const ux = dx / len;
    const uy = dy / len;
    // Distance from a shape's centre to its outline along the edge.
    const edge = (n: Placed) =>
      n.round ? R : Math.min(n.hw / (Math.abs(ux) || 1e-9), n.hh / (Math.abs(uy) || 1e-9));
    const x1 = a.x + ux * (edge(a) + 3);
    const y1 = a.y + uy * (edge(a) + 3);
    const tipX = b.x - ux * (edge(b) + 3);
    const tipY = b.y - uy * (edge(b) + 3);
    // The line stops short of the arrow's tip so it never pokes through.
    const x2 = e.arrow ? tipX - ux * 7 : tipX;
    const y2 = e.arrow ? tipY - uy * 7 : tipY;
    return [
      {
        ...e,
        key: `${e.from}>${e.to}`,
        x1,
        y1,
        x2,
        y2,
        head: `translate(${tipX}px, ${tipY}px) rotate(${(Math.atan2(uy, ux) * 180) / Math.PI}deg)`,
        mid: `translate(${(x1 + tipX) / 2}px, ${(y1 + tipY) / 2}px)`,
        labelW: 14 + (e.text?.length ?? 0) * 6.6,
        path: `M${x1} ${y1} L${tipX} ${tipY}`,
      },
    ];
  });

  const stacked = new Map<string, number>();
  const tags = (scene.tags ?? []).flatMap((t) => {
    const n = at.get(t.on);
    if (!n) return [];
    const slot = `${t.on}${t.below ? 'v' : '^'}`;
    const nth = stacked.get(slot) ?? 0;
    stacked.set(slot, nth + 1);
    const offset = n.hh + 20 + nth * 26;
    return [{ ...t, x: n.x, y: t.below ? n.y + offset : n.y - offset, w: 18 + t.text.length * 7.3 }];
  });

  const spans = (scene.spans ?? []).flatMap((s) => {
    const a = at.get(s.from);
    const b = at.get(s.to);
    if (!a || !b) return [];
    const x = Math.min(a.x - a.hw, b.x - b.hw) - 8;
    const y = Math.min(a.y - a.hh, b.y - b.hh) - 8;
    const w = Math.max(a.x + a.hw, b.x + b.hw) + 8 - x;
    const h = Math.max(a.y + a.hh, b.y + b.hh) + 8 - y;
    return [{ ...s, x, y, w, h }];
  });

  return { nodes: [...at.values()], edges, tags, spans };
}

/**
 * The illustrated example a topic opens with: one small problem, solved a
 * step at a time. A drawing on top changes with each step (pointers slide,
 * boxes light up, data travels along the arrows); under it, a numbered track
 * and a short card say what just happened and why.
 */
@Component({
  selector: 'app-walkthrough',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [Icon, RichPipe],
  templateUrl: './walkthrough.html',
  styleUrl: './walkthrough.scss',
  host: { '(keydown)': 'onKey($event)' },
})
export class Walkthrough {
  readonly walk = input.required<Walk>();

  /** Back to the first step whenever the topic (and so the walk) changes. */
  protected readonly index = linkedSignal({ source: this.walk, computation: () => 0 });
  protected readonly total = computed(() => this.walk().steps.length);
  protected readonly step = computed(() => this.walk().steps[this.index()]);
  protected readonly upNext = computed(() => this.walk().steps[this.index() + 1]);
  protected readonly kind = computed(() => KIND[this.step().kind]);
  protected readonly scene = computed(() => place(this.step().scene));

  /**
   * One frame for every step, sized to fit all of them, so the drawing never
   * rescales or jumps as the steps change.
   */
  protected readonly frame = computed(() => {
    let x0 = Infinity;
    let y0 = Infinity;
    let x1 = -Infinity;
    let y1 = -Infinity;
    const fit = (l: number, t: number, r: number, b: number) => {
      x0 = Math.min(x0, l);
      y0 = Math.min(y0, t);
      x1 = Math.max(x1, r);
      y1 = Math.max(y1, b);
    };
    for (const step of this.walk().steps) {
      const s = place(step.scene);
      for (const n of s.nodes) fit(n.x - n.hw, n.y - n.hh, n.x + n.hw, n.y + n.hh + 5);
      for (const t of s.tags) fit(t.x - t.w / 2, t.y - 17, t.x + t.w / 2, t.y + 17);
      for (const p of s.spans) fit(p.x, p.y, p.x + p.w, p.y + p.h + (p.text ? 24 : 0));
    }
    const pad = 16;
    const w = x1 - x0 + pad * 2;
    const h = y1 - y0 + pad * 2;
    return { view: `${x0 - pad} ${y0 - pad} ${w} ${h}`, w };
  });

  /** The colour key, for only the colours this walkthrough uses. */
  protected readonly legend = computed(() => {
    const used = new Set<Tone>();
    for (const { scene } of this.walk().steps) {
      for (const n of scene.nodes) if (n.tone) used.add(n.tone);
    }
    return (Object.keys(LEGEND) as Tone[])
      .filter((tone) => used.has(tone))
      .map((tone) => ({ tone, text: LEGEND[tone] }));
  });

  protected readonly motion =
    typeof matchMedia !== 'function' || !matchMedia('(prefers-reduced-motion: reduce)').matches;

  protected readonly playing = signal(false);
  private timer: ReturnType<typeof setInterval> | undefined;

  constructor() {
    inject(DestroyRef).onDestroy(() => this.stop());
  }

  protected go(i: number, fromPlayer = false): void {
    if (!fromPlayer) this.stop();
    this.index.set(Math.max(0, Math.min(i, this.total() - 1)));
  }

  /** Plays the steps one after another, from the start if already at the end. */
  protected toggle(): void {
    if (this.playing()) return this.stop();
    if (this.index() >= this.total() - 1) this.index.set(0);
    this.playing.set(true);
    this.timer = setInterval(() => {
      if (this.index() >= this.total() - 1) this.stop();
      else this.go(this.index() + 1, true);
    }, PLAY_MS);
  }

  private stop(): void {
    clearInterval(this.timer);
    this.timer = undefined;
    this.playing.set(false);
  }

  protected onKey(event: KeyboardEvent): void {
    if ((event.target as HTMLElement).closest('input, textarea')) return;
    if (event.key === 'ArrowRight') this.go(this.index() + 1);
    else if (event.key === 'ArrowLeft') this.go(this.index() - 1);
    else return;
    event.preventDefault();
  }

  protected move(x: number, y: number): string {
    return `translate(${x}px, ${y}px)`;
  }

  /** `+ added`, `~ changed`, `- removed`. */
  protected change(line: string): { mark: string; text: string } {
    const mark = line[0];
    return '+~-'.includes(mark) ? { mark, text: line.slice(1).trim() } : { mark: '~', text: line };
  }

  protected readonly boxW = BOX_W;
  protected readonly boxH = BOX_H;
  protected readonly r = R;
}
