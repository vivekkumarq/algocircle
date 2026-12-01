import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { CONTROLS, createStepPlayer } from './step-player';

/* ---------------------------------------------------------------------------
   Pointer diagrams (two pointers, fast and slow) plus the sieve and
   union-find. Like every other visual, the frames come from running the real
   algorithm, so the picture always agrees with the code beside it.
   --------------------------------------------------------------------------- */

/* ========================== Pair sum, try your own ========================= */

type Verdict = 'low' | 'high' | 'hit' | 'none';

interface PairFrame {
  lo: number;
  hi: number;
  sum: number;
  verdict: Verdict;
  note: string;
}

interface PairRun {
  frames: PairFrame[];
  /** prunedAt[i][j]: the frame whose move ruled out the pair (i, j). */
  prunedAt: number[][];
}

export function runPairSum(values: number[], target: number): PairRun {
  const n = values.length;
  const prunedAt = values.map(() => values.map(() => Infinity));
  const frames: PairFrame[] = [];
  let lo = 0;
  let hi = n - 1;

  while (lo < hi) {
    const sum = values[lo] + values[hi];
    const k = frames.length;
    const a = values[lo];
    const b = values[hi];

    if (sum === target) {
      frames.push({
        lo,
        hi,
        sum,
        verdict: 'hit',
        note: `${a} + ${b} = ${target}. Found the pair at indices ${lo} and ${hi}.`,
      });
      return { frames, prunedAt };
    }

    if (sum < target) {
      for (let j = lo + 1; j <= hi; j++) prunedAt[lo][j] = Math.min(prunedAt[lo][j], k);
      frames.push({
        lo,
        hi,
        sum,
        verdict: 'low',
        note: `${a} + ${b} = ${sum}, below ${target}. Even the largest value left (${b}) is not enough for ${a}, so every pair using ${a} is out (its whole row). Move lo right.`,
      });
      lo++;
    } else {
      for (let i = lo; i < hi; i++) prunedAt[i][hi] = Math.min(prunedAt[i][hi], k);
      frames.push({
        lo,
        hi,
        sum,
        verdict: 'high',
        note: `${a} + ${b} = ${sum}, above ${target}. Even the smallest value left (${a}) is too much for ${b}, so every pair using ${b} is out (its whole column). Move hi left.`,
      });
      hi--;
    }
  }

  frames.push({
    lo,
    hi,
    sum: NaN,
    verdict: 'none',
    note: `The pointers met. Every pair has been ruled out, so no two values add up to ${target}.`,
  });
  return { frames, prunedAt };
}

@Component({
  selector: 'viz-pair-lab',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <figure class="viz">
      <form class="viz-input" (submit)="$event.preventDefault(); apply(numbers.value, goal.value)">
        <label>
          Sorted array (try your own)
          <input
            #numbers
            type="text"
            [value]="values().join(', ')"
            spellcheck="false"
            inputmode="numeric"
          />
        </label>
        <label>
          Target
          <input #goal type="number" [value]="target()" />
        </label>
        <button type="submit" class="viz-btn viz-btn--primary">Run it</button>
        <button type="button" class="viz-btn" (click)="random()">🎲 Random</button>
        @if (message()) {
          <p class="viz-input__error">{{ message() }}</p>
        }
      </form>

      <div class="viz-split">
        <div>
          <div class="viz-track" [style.--n]="values().length">
            <div class="viz-lane">
              <span class="viz-ptr" [style.--i]="frame().lo">lo</span>
              <span
                class="viz-ptr viz-ptr--b"
                [style.--i]="frame().hi"
                [class.viz-ptr--gone]="frame().verdict === 'none'"
                >hi</span
              >
            </div>
            <div class="viz-row">
              @for (value of values(); track $index) {
                <span
                  class="viz-cell"
                  [class.viz-cell--dropped]="$index < frame().lo || $index > frame().hi"
                  [class.viz-cell--active]="
                    frame().verdict !== 'hit' &&
                    frame().verdict !== 'none' &&
                    ($index === frame().lo || $index === frame().hi)
                  "
                  [class.viz-cell--found]="
                    frame().verdict === 'hit' && ($index === frame().lo || $index === frame().hi)
                  "
                  >{{ value }}</span
                >
              }
            </div>
          </div>

          <div class="viz-stats">
            @if (frame().verdict !== 'none') {
              <span
                class="viz-stat"
                [class.viz-stat--low]="frame().verdict === 'low'"
                [class.viz-stat--high]="frame().verdict === 'high'"
                [class.viz-stat--hit]="frame().verdict === 'hit'"
              >
                sum <b>{{ frame().sum }}</b>
                {{ frame().verdict === 'low' ? '<' : frame().verdict === 'high' ? '>' : '=' }}
                target <b>{{ target() }}</b>
              </span>
            }
            <span class="viz-stat"
              >pairs looked at <b>{{ player.index() + 1 }}</b></span
            >
            <span class="viz-stat"
              >a nested loop checks <b>{{ allPairs() }}</b></span
            >
          </div>
          <p class="viz-note">{{ frame().note }}</p>
        </div>

        <div aria-label="Pair matrix: each cell is one pair (row index, column index)">
          <div class="viz-matrix" [style.--n]="values().length">
            <span></span>
            @for (v of values(); track $index) {
              <span>{{ $index }}</span>
            }
            @for (row of values(); track $index; let i = $index) {
              <span>{{ i }}</span>
              @for (col of values(); track $index; let j = $index) {
                <span [class]="cell(i, j)"></span>
              }
            }
          </div>
          <p class="viz-matrix-cap">
            Every possible pair. Each move wipes out a whole row or column. That is why one pass is
            enough.
          </p>
        </div>
      </div>
      ${CONTROLS}
    </figure>
  `,
})
export class VizPairLab {
  protected readonly values = signal([1, 3, 4, 6, 8, 9, 14]);
  protected readonly target = signal(13);
  protected readonly message = signal('');

  private readonly run = computed(() => runPairSum(this.values(), this.target()));
  get frames(): PairFrame[] {
    return this.run().frames;
  }

  protected readonly player = createStepPlayer(() => this.run().frames.length, 1500);
  protected readonly frame = computed(
    () => this.run().frames[Math.min(this.player.index(), this.run().frames.length - 1)],
  );
  protected readonly allPairs = computed(
    () => (this.values().length * (this.values().length - 1)) / 2,
  );

  protected cell(i: number, j: number): string {
    if (j <= i) return '';
    const at = this.player.index();
    const f = this.frame();
    if (i === f.lo && j === f.hi && f.verdict !== 'none')
      return f.verdict === 'hit' ? 'm-hit' : 'm-now';
    const pruned = this.run().prunedAt[i][j];
    if (pruned < at) return 'm-out';
    if (pruned === at) return 'm-fresh';
    return 'm-open';
  }

  protected apply(raw: string, goal: string): void {
    const parsed = raw
      .split(/[\s,]+/)
      .filter(Boolean)
      .map(Number);
    const target = Number(goal);
    if (parsed.some((v) => !Number.isFinite(v)) || !Number.isFinite(target)) {
      this.message.set('Use whole numbers separated by commas, e.g. 2, 5, 9, 11.');
      return;
    }
    if (parsed.length < 2 || parsed.length > 12) {
      this.message.set('Give between 2 and 12 numbers so it fits on screen.');
      return;
    }
    const sorted = [...parsed].sort((a, b) => a - b);
    const changed = sorted.some((v, i) => v !== parsed[i]);
    this.message.set(
      changed ? 'Two pointers need sorted input, so the array was sorted first.' : '',
    );
    this.values.set(sorted);
    this.target.set(target);
    this.player.reset();
  }

  protected random(): void {
    const size = 6 + Math.floor(Math.random() * 4);
    const pool = new Set<number>();
    while (pool.size < size) pool.add(1 + Math.floor(Math.random() * 30));
    const sorted = [...pool].sort((a, b) => a - b);
    const hit = Math.random() < 0.75;
    const i = Math.floor(Math.random() * (size - 1));
    const j = i + 1 + Math.floor(Math.random() * (size - 1 - i));
    this.message.set('');
    this.values.set(sorted);
    this.target.set(hit ? sorted[i] + sorted[j] : sorted[0] + sorted[1] - 1);
    this.player.reset();
  }
}

/* ========================= Read and write pointers ======================== */

interface DedupeFrame {
  cells: number[];
  read: number;
  write: number;
  wrote: number;
  note: string;
}

@Component({
  selector: 'viz-read-write',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <figure class="viz">
      <div class="viz-track" [style.--n]="frames[0].cells.length">
        <div class="viz-lane">
          <span
            class="viz-ptr viz-ptr--c"
            [style.--i]="frame().write"
            [class.viz-ptr--gone]="frame().write >= frames[0].cells.length"
            >write</span
          >
        </div>
        <div class="viz-row">
          @for (value of frame().cells; track $index) {
            <span
              class="viz-cell"
              [class.viz-cell--kept]="$index < frame().write"
              [class.viz-cell--active]="$index === frame().read"
              [class.viz-cell--swap]="$index === frame().wrote"
              >{{ value }}</span
            >
          }
        </div>
        <div class="viz-lane viz-lane--below">
          <span class="viz-ptr" [style.--i]="frame().read" [class.viz-ptr--gone]="frame().read < 0"
            >read</span
          >
        </div>
      </div>
      <figcaption class="viz-legend">
        <span><i class="k-prime"></i> kept: the answer so far</span>
        <span><i class="k-now"></i> being read</span>
      </figcaption>
      <p class="viz-note">{{ frame().note }}</p>
      ${CONTROLS}
    </figure>
  `,
})
export class VizReadWrite {
  protected readonly frames = this.build([1, 1, 2, 2, 2, 3, 4, 4, 5]);
  protected readonly player = createStepPlayer(() => this.frames.length, 1200);
  protected readonly frame = computed(() => this.frames[this.player.index()]);

  private build(start: number[]): DedupeFrame[] {
    const a = [...start];
    const frames: DedupeFrame[] = [
      {
        cells: [...a],
        read: -1,
        write: 1,
        wrote: -1,
        note: 'Sorted, so duplicates sit next to each other. The first value is always kept: write starts at 1.',
      },
    ];
    let write = 1;
    for (let read = 1; read < a.length; read++) {
      if (a[read] !== a[write - 1]) {
        const lastKept = a[write - 1];
        a[write] = a[read];
        frames.push({
          cells: [...a],
          read,
          write: write + 1,
          wrote: write,
          note: `${a[read]} differs from the last kept value (${lastKept}). Copy it to slot ${write} and move write on.`,
        });
        write++;
      } else {
        frames.push({
          cells: [...a],
          read,
          write,
          wrote: -1,
          note: `${a[read]} equals the last kept value. Skip it: only read moves.`,
        });
      }
    }
    frames.push({
      cells: [...a],
      read: -1,
      write,
      wrote: -1,
      note: `Done in one pass, no extra array. The first ${write} slots are the answer; what lies after them no longer matters.`,
    });
    return frames;
  }
}

/* ============================ Dutch national flag ========================== */

interface FlagFrame {
  cells: number[];
  lo: number;
  mid: number;
  hi: number;
  swapped: number[];
  note: string;
}

@Component({
  selector: 'viz-dutch-flag',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <figure class="viz">
      <div class="viz-track" [style.--n]="frames[0].cells.length">
        <div class="viz-lane">
          <span class="viz-ptr" [style.--i]="frame().lo">lo</span>
          <span
            class="viz-ptr viz-ptr--b"
            [style.--i]="frame().hi"
            [class.viz-ptr--gone]="frame().hi < 0"
            >hi</span
          >
        </div>
        <div class="viz-row">
          @for (value of frame().cells; track $index) {
            <span
              class="viz-cell"
              [class]="'viz-cell viz-cell--v' + value"
              [class.viz-cell--swap]="frame().swapped.includes($index)"
              [class.viz-cell--active]="$index === frame().mid && frame().mid <= frame().hi"
              >{{ value }}</span
            >
          }
        </div>
        <div class="viz-lane viz-lane--below">
          <span class="viz-ptr viz-ptr--c" [style.--i]="frame().mid">mid</span>
        </div>
      </div>
      <figcaption class="viz-legend">
        <span>[0, lo) are 0s</span>
        <span>[lo, mid) are 1s</span>
        <span>[mid, hi] unknown</span>
        <span>(hi, end] are 2s</span>
      </figcaption>
      <p class="viz-note">{{ frame().note }}</p>
      ${CONTROLS}
    </figure>
  `,
})
export class VizDutchFlag {
  protected readonly frames = this.build([2, 0, 2, 1, 1, 0, 0, 2, 1]);
  protected readonly player = createStepPlayer(() => this.frames.length, 1300);
  protected readonly frame = computed(() => this.frames[this.player.index()]);

  private build(start: number[]): FlagFrame[] {
    const a = [...start];
    let lo = 0;
    let mid = 0;
    let hi = a.length - 1;
    const frames: FlagFrame[] = [
      {
        cells: [...a],
        lo,
        mid,
        hi,
        swapped: [],
        note: 'Everything is unknown. mid looks at one value at a time and sends it to its region.',
      },
    ];
    const swap = (i: number, j: number): void => {
      [a[i], a[j]] = [a[j], a[i]];
    };

    while (mid <= hi) {
      const v = a[mid];
      if (v === 0) {
        swap(lo, mid);
        frames.push({
          cells: [...a],
          lo: lo + 1,
          mid: mid + 1,
          hi,
          swapped: [lo, mid],
          note: `a[mid] is 0: swap it to lo, then both lo and mid move right.`,
        });
        lo++;
        mid++;
      } else if (v === 1) {
        frames.push({
          cells: [...a],
          lo,
          mid: mid + 1,
          hi,
          swapped: [],
          note: `a[mid] is 1: already in the middle region. Just move mid.`,
        });
        mid++;
      } else {
        swap(mid, hi);
        frames.push({
          cells: [...a],
          lo,
          mid,
          hi: hi - 1,
          swapped: [mid, hi],
          note: `a[mid] is 2: swap it to hi and shrink hi. mid stays, because the value that arrived is still unchecked.`,
        });
        hi--;
      }
    }
    frames.push({
      cells: [...a],
      lo,
      mid,
      hi: -1,
      swapped: [],
      note: 'mid passed hi: nothing unknown is left. Sorted in one pass with three pointers.',
    });
    return frames;
  }
}

/* ============================ Merge two sorted ============================= */

interface MergeFrame {
  i: number;
  j: number;
  out: (number | null)[];
  took: 'a' | 'b' | null;
  note: string;
}

@Component({
  selector: 'viz-merge-sorted',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <figure class="viz">
      <div class="viz-labelled">
        <b>A</b>
        <div class="viz-track" [style.--n]="total">
          <div class="viz-lane">
            <span
              class="viz-ptr"
              [style.--i]="frame().i"
              [class.viz-ptr--gone]="frame().i >= a.length"
              >i</span
            >
          </div>
          <div class="viz-row">
            @for (value of a; track $index) {
              <span
                class="viz-cell"
                [class.viz-cell--dropped]="$index < frame().i"
                [class.viz-cell--active]="$index === frame().i"
                >{{ value }}</span
              >
            }
          </div>
        </div>
        <b>B</b>
        <div class="viz-track" [style.--n]="total">
          <div class="viz-lane">
            <span
              class="viz-ptr viz-ptr--b"
              [style.--i]="frame().j"
              [class.viz-ptr--gone]="frame().j >= b.length"
              >j</span
            >
          </div>
          <div class="viz-row">
            @for (value of b; track $index) {
              <span
                class="viz-cell"
                [class.viz-cell--dropped]="$index < frame().j"
                [class.viz-cell--active]="$index === frame().j"
                >{{ value }}</span
              >
            }
          </div>
        </div>
        <b>out</b>
        <div class="viz-track" [style.--n]="total">
          <div class="viz-lane"></div>
          <div class="viz-row">
            @for (value of frame().out; track $index) {
              <span
                class="viz-cell"
                [class.viz-cell--empty]="value === null"
                [class.viz-cell--kept]="value !== null"
                [class.viz-cell--swap]="value !== null && $index === filled() - 1 && frame().took"
                >{{ value ?? '·' }}</span
              >
            }
          </div>
        </div>
      </div>
      <p class="viz-note">{{ frame().note }}</p>
      ${CONTROLS}
    </figure>
  `,
})
export class VizMergeSorted {
  protected readonly a = [1, 4, 7, 9];
  protected readonly b = [2, 3, 8, 10, 12];
  protected readonly total = this.a.length + this.b.length;
  protected readonly frames = this.build();
  protected readonly player = createStepPlayer(() => this.frames.length, 1100);
  protected readonly frame = computed(() => this.frames[this.player.index()]);
  protected readonly filled = computed(() => this.frame().out.filter((v) => v !== null).length);

  private build(): MergeFrame[] {
    const { a, b } = this;
    const out: (number | null)[] = Array(this.total).fill(null);
    let i = 0;
    let j = 0;
    let k = 0;
    const frames: MergeFrame[] = [
      {
        i,
        j,
        out: [...out],
        took: null,
        note: 'Both lists are sorted, so the smallest value left is always at the front of one of them.',
      },
    ];
    while (i < a.length || j < b.length) {
      const takeA = j >= b.length || (i < a.length && a[i] <= b[j]);
      let note: string;
      if (i >= a.length) note = `A is used up. Copy the rest of B: ${b[j]}.`;
      else if (j >= b.length) note = `B is used up. Copy the rest of A: ${a[i]}.`;
      else
        note = takeA
          ? `${a[i]} ≤ ${b[j]}: take ${a[i]} from A, move i.`
          : `${b[j]} < ${a[i]}: take ${b[j]} from B, move j.`;
      out[k++] = takeA ? a[i++] : b[j++];
      frames.push({ i, j, out: [...out], took: takeA ? 'a' : 'b', note });
    }
    frames.push({
      i,
      j,
      out: [...out],
      took: null,
      note: `Merged ${this.total} values with ${this.total} moves: O(n + m). Neither pointer ever went back.`,
    });
    return frames;
  }
}

/* ============================ Fast and slow ================================ */

interface CycleFrame {
  slow: number;
  fast: number;
  phase: 1 | 2;
  met: boolean;
  note: string;
}

const NEXT = [1, 2, 3, 4, 5, 6, 7, 2];

function cycleNodes(): { x: number; y: number }[] {
  const tail = [
    { x: 30, y: 95 },
    { x: 90, y: 95 },
  ];
  const ring = Array.from({ length: 6 }, (_, k) => {
    const angle = Math.PI - (k * Math.PI) / 3;
    return { x: Math.round(210 + 60 * Math.cos(angle)), y: Math.round(95 - 60 * Math.sin(angle)) };
  });
  return [...tail, ...ring];
}

@Component({
  selector: 'viz-fast-slow',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <figure class="viz">
      <svg
        viewBox="0 0 320 200"
        role="img"
        aria-label="Fast and slow pointers on a linked list with a cycle"
      >
        <defs>
          <marker
            id="fs-head"
            viewBox="0 0 10 10"
            refX="9"
            refY="5"
            markerUnits="userSpaceOnUse"
            markerWidth="8"
            markerHeight="8"
            orient="auto-start-reverse"
          >
            <path d="M0 0 L10 5 L0 10 z" class="viz-arrowhead" />
          </marker>
        </defs>
        @for (edge of edges; track $index) {
          <line
            [attr.x1]="edge.x1"
            [attr.y1]="edge.y1"
            [attr.x2]="edge.x2"
            [attr.y2]="edge.y2"
            class="viz-edge"
            [class.viz-edge--on]="edge.back"
            marker-end="url(#fs-head)"
          />
        }
        @for (node of nodes; track $index) {
          <circle
            [attr.cx]="node.x"
            [attr.cy]="node.y"
            r="14"
            class="viz-node"
            [class.viz-node--done]="frame().met && $index === frame().slow"
          />
          <text [attr.x]="node.x" [attr.y]="node.y" class="viz-label">{{ $index }}</text>
        }
        <g class="fs-token" [style.transform]="at(frame().slow, -1)">
          <circle r="9" class="fs-slow" />
          <text class="fs-text">{{ frame().phase === 1 ? 'S' : 'H' }}</text>
        </g>
        <g class="fs-token" [style.transform]="at(frame().fast, 1)">
          <circle r="9" class="fs-fast" />
          <text class="fs-text">{{ frame().phase === 1 ? 'F' : 'M' }}</text>
        </g>
        <text x="160" y="192" class="viz-caption">tail of 2 nodes, then a cycle of 6 that re-enters at node 2</text>
      </svg>
      <figcaption class="viz-legend">
        @if (frame().phase === 1) {
          <span><i class="k-prime"></i> S: slow, 1 step</span>
          <span><i class="k-now"></i> F: fast, 2 steps</span>
        } @else {
          <span><i class="k-prime"></i> H: from the head</span>
          <span><i class="k-now"></i> M: from the meeting point</span>
        }
      </figcaption>
      <p class="viz-note">{{ frame().note }}</p>
      ${CONTROLS}
    </figure>
  `,
  styles: `
    .fs-token {
      transition: transform var(--dur-slow) var(--ease);
    }
    .fs-slow {
      fill: var(--easy);
    }
    .fs-fast {
      fill: var(--accent);
    }
    .fs-text {
      font-family: var(--font-mono);
      font-size: 10px;
      font-weight: 700;
      fill: var(--accent-contrast);
      text-anchor: middle;
      dominant-baseline: central;
    }
  `,
})
export class VizFastSlow {
  protected readonly nodes = cycleNodes();
  protected readonly edges = NEXT.map((to, from) => {
    const a = this.nodes[from];
    const b = this.nodes[to];
    const len = Math.hypot(b.x - a.x, b.y - a.y);
    const ux = (b.x - a.x) / len;
    const uy = (b.y - a.y) / len;
    return {
      x1: a.x + ux * 15,
      y1: a.y + uy * 15,
      x2: b.x - ux * 16,
      y2: b.y - uy * 16,
      back: from === 7,
    };
  });
  protected readonly frames = this.build();
  protected readonly player = createStepPlayer(() => this.frames.length, 1300);
  protected readonly frame = computed(() => this.frames[this.player.index()]);

  /** Token position: right on its node's column, slow above and fast below. */
  protected at(node: number, side: -1 | 1): string {
    const { x, y } = this.nodes[node];
    return `translate(${x}px, ${y + side * 25}px)`;
  }

  private build(): CycleFrame[] {
    let slow = 0;
    let fast = 0;
    const frames: CycleFrame[] = [
      {
        slow,
        fast,
        phase: 1,
        met: false,
        note: 'Both start at the head. Each round slow moves 1 node and fast moves 2.',
      },
    ];
    do {
      slow = NEXT[slow];
      fast = NEXT[NEXT[fast]];
      frames.push({
        slow,
        fast,
        phase: 1,
        met: slow === fast,
        note:
          slow === fast
            ? `They meet at node ${slow}. A list without a cycle would have let fast fall off the end, so there is a cycle.`
            : `slow → ${slow}, fast → ${fast}. Inside the loop, fast closes the gap by exactly one node per round, so it cannot jump over slow.`,
      });
    } while (slow !== fast);

    let head = 0;
    let meet = slow;
    frames.push({
      slow: head,
      fast: meet,
      phase: 2,
      met: false,
      note: 'Phase 2: put one pointer back on the head, keep one at the meeting point. Now both move 1 step.',
    });
    while (head !== meet) {
      head = NEXT[head];
      meet = NEXT[meet];
      frames.push({
        slow: head,
        fast: meet,
        phase: 2,
        met: head === meet,
        note:
          head === meet
            ? `They meet at node ${head}, right where the cycle starts. The tail length equals the distance from the meeting point to the entry.`
            : `head → ${head}, meeting pointer → ${meet}.`,
      });
    }
    return frames;
  }
}

/* ============================ Sieve of Eratosthenes ======================== */

interface SieveFrame {
  prime: number;
  struck: Set<number>;
  hits: number[];
  done: boolean;
  note: string;
}

@Component({
  selector: 'viz-sieve',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <figure class="viz">
      <div class="viz-grid">
        @for (n of numbers; track n) {
          <span
            class="viz-cell"
            [class.viz-cell--struck]="
              n === 1 || (frame().struck.has(n) && !frame().hits.includes(n))
            "
            [class.viz-cell--hit]="frame().hits.includes(n)"
            [class.viz-cell--active]="n === frame().prime"
            [class.viz-cell--prime]="
              n > 1 &&
              n !== frame().prime &&
              !frame().struck.has(n) &&
              (n < frame().prime || frame().done)
            "
            >{{ n }}</span
          >
        }
      </div>
      <figcaption class="viz-legend">
        <span><i class="k-now"></i> current prime</span>
        <span><i class="k-hit"></i> crossed out this round</span>
        <span><i class="k-prime"></i> confirmed prime</span>
      </figcaption>
      <p class="viz-note">{{ frame().note }}</p>
      ${CONTROLS}
    </figure>
  `,
})
export class VizSieve {
  private readonly limit = 60;
  protected readonly numbers = Array.from({ length: this.limit }, (_, i) => i + 1);
  protected readonly frames = this.build();
  protected readonly player = createStepPlayer(() => this.frames.length, 1500);
  protected readonly frame = computed(() => this.frames[this.player.index()]);

  private build(): SieveFrame[] {
    const struck = new Set<number>();
    const frames: SieveFrame[] = [
      {
        prime: 0,
        struck: new Set(),
        hits: [],
        done: false,
        note: `Find every prime up to ${this.limit}. Start by assuming all of 2…${this.limit} are prime.`,
      },
    ];
    for (let p = 2; p * p <= this.limit; p++) {
      if (struck.has(p)) continue;
      const hits: number[] = [];
      for (let m = p * p; m <= this.limit; m += p) {
        if (!struck.has(m)) hits.push(m);
        struck.add(m);
      }
      frames.push({
        prime: p,
        struck: new Set(struck),
        hits,
        done: false,
        note: `${p} is prime. Cross out its multiples starting at ${p}×${p} = ${p * p}. Smaller multiples were already crossed by a smaller prime. ${hits.length} new.`,
      });
    }
    const count = this.numbers.filter((n) => n > 1 && !struck.has(n)).length;
    frames.push({
      prime: 0,
      struck,
      hits: [],
      done: true,
      note: `Stop once p × p > ${this.limit}: any composite left would need a factor larger than √${this.limit}, and it has none. ${count} primes remain. O(n log log n).`,
    });
    return frames;
  }
}

/* ============================== Union-find ================================= */

interface UnionFrame {
  parent: number[];
  path: number[];
  note: string;
}

@Component({
  selector: 'viz-union-find',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <figure class="viz">
      <svg viewBox="0 0 320 150" role="img" aria-label="Union-find: each node points at its parent">
        <defs>
          <marker
            id="uf-head"
            viewBox="0 0 10 10"
            refX="8"
            refY="5"
            markerUnits="userSpaceOnUse"
            markerWidth="8"
            markerHeight="8"
            orient="auto-start-reverse"
          >
            <path d="M0 0 L10 5 L0 10 z" class="viz-arrowhead" />
          </marker>
        </defs>
        @for (p of frame().parent; track $index) {
          @if (p !== $index) {
            <path
              [attr.d]="arc($index, p)"
              class="viz-edge"
              [class.viz-edge--on]="frame().path.includes($index)"
              marker-end="url(#uf-head)"
            />
          }
        }
        @for (p of frame().parent; track $index) {
          <circle
            [attr.cx]="x($index)"
            cy="110"
            r="13"
            class="viz-node"
            [class.viz-node--active]="frame().path.includes($index)"
            [class.viz-node--done]="
              p === $index && size($index) > 1 && !frame().path.includes($index)
            "
          />
          <text
            [attr.x]="x($index)"
            y="110"
            class="viz-label"
            [class.viz-label--on]="frame().path.includes($index)"
          >
            {{ $index }}
          </text>
        }
        <text x="160" y="142" class="viz-caption">
          green = root of a group · arrows point to the parent
        </text>
      </svg>
      <p class="viz-caption-label">parent array</p>
      <div class="viz-row">
        @for (p of frame().parent; track $index) {
          <span class="viz-cell" [class.viz-cell--marked]="frame().path.includes($index)">{{
            p
          }}</span>
        }
      </div>
      <p class="viz-note">{{ frame().note }}</p>
      ${CONTROLS}
    </figure>
  `,
})
export class VizUnionFind {
  protected readonly frames = this.build();
  protected readonly player = createStepPlayer(() => this.frames.length, 1500);
  protected readonly frame = computed(() => this.frames[this.player.index()]);

  protected x(i: number): number {
    return 28 + i * 37.7;
  }

  protected arc(from: number, to: number): string {
    const x1 = this.x(from);
    const x2 = this.x(to);
    const lift = 22 + Math.abs(x1 - x2) * 0.32;
    return `M${x1} 96 Q${(x1 + x2) / 2} ${96 - lift} ${x2} 96`;
  }

  protected size(root: number): number {
    const parent = this.frame().parent;
    const find = (i: number): number => (parent[i] === i ? i : find(parent[i]));
    return parent.filter((_, i) => find(i) === root).length;
  }

  private build(): UnionFrame[] {
    const parent = Array.from({ length: 8 }, (_, i) => i);
    const size = parent.map(() => 1);
    const frames: UnionFrame[] = [
      {
        parent: [...parent],
        path: [],
        note: 'Eight people, eight groups. Each node is its own root: parent[i] = i.',
      },
    ];

    const pathOf = (i: number): number[] => {
      const out = [i];
      while (parent[out.at(-1)!] !== out.at(-1)!) out.push(parent[out.at(-1)!]);
      return out;
    };

    const union = (a: number, b: number): void => {
      const pa = pathOf(a);
      const pb = pathOf(b);
      let ra = pa.at(-1)!;
      let rb = pb.at(-1)!;
      if (ra === rb) {
        frames.push({
          parent: [...parent],
          path: [...pa, ...pb],
          note: `union(${a}, ${b}): both reach root ${ra}. Already in the same group, so this edge would make a cycle.`,
        });
        return;
      }
      if (size[ra] < size[rb]) [ra, rb] = [rb, ra];
      parent[rb] = ra;
      size[ra] += size[rb];
      frames.push({
        parent: [...parent],
        path: [...pa, ...pb],
        note: `union(${a}, ${b}): roots are ${pa.at(-1)} and ${pb.at(-1)}. Hang the smaller group under the bigger: parent[${rb}] = ${ra}.`,
      });
    };

    const find = (a: number): void => {
      const path = pathOf(a);
      const root = path.at(-1)!;
      frames.push({
        parent: [...parent],
        path,
        note: `find(${a}) walks ${path.join(' → ')} to the root ${root}.`,
      });
      for (const node of path) parent[node] = root;
      frames.push({
        parent: [...parent],
        path: [a, root],
        note: `Path compression: every node on that walk now points straight at ${root}. The next find(${a}) is one hop.`,
      });
    };

    union(0, 1);
    union(2, 3);
    union(4, 5);
    union(6, 7);
    union(1, 3);
    union(5, 7);
    union(3, 7);
    find(6);
    union(0, 6);
    return frames;
  }
}
