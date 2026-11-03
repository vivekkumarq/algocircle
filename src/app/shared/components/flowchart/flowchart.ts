import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  computed,
  inject,
  input,
  signal,
} from '@angular/core';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import { Block } from '../../../core/models/chapter.models';
import { richText } from '../../pipes/rich.pipe';

type DecideBlock = Extract<Block, { kind: 'decide' }>;
type LoopBlock = Extract<Block, { kind: 'loop' }>;

function useRich(): (text: string | undefined) => SafeHtml {
  const sanitizer = inject(DomSanitizer);
  return (text) => sanitizer.bypassSecurityTrustHtml(richText(text));
}

/**
 * A decision flowchart the reader walks. Questions are asked in order and the
 * first "yes" decides; every "no" drops to the next question.
 */
@Component({
  selector: 'app-decide-flow',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @let flow = block();
    <figure class="flow decide" [class.is-done]="done()">
      <header class="flow__head">
        <span class="flow__tag">Flowchart</span>
        <span class="flow__title" [innerHTML]="rich(flow.title)"></span>
        @if (answers().length) {
          <button type="button" class="flow__restart" (click)="answers.set([])">
            ↺ Start over
          </button>
        }
      </header>

      <div class="decide__start" [innerHTML]="rich(flow.start)"></div>

      @for (question of flow.questions; track $index) {
        <div class="decide__link">
          <span>{{ $first ? '' : 'no' }}</span>
        </div>
        <div
          class="decide__row"
          [class.is-active]="$index === active()"
          [class.is-no]="answers()[$index] === false"
          [class.is-yes]="answers()[$index] === true"
          [class.is-off]="done() && answers()[$index] === undefined"
        >
          <div class="decide__q">
            <span class="decide__diamond" aria-hidden="true">?</span>
            <p [innerHTML]="rich(question.ask)"></p>
            @if ($index === active()) {
              <span class="decide__answer">
                <button type="button" class="decide__btn decide__btn--yes" (click)="answer(true)">
                  Yes
                </button>
                <button type="button" class="decide__btn" (click)="answer(false)">No</button>
              </span>
            }
          </div>
          <div class="decide__yes">
            <span class="decide__arrow" aria-hidden="true">yes</span>
            <div class="decide__result" [innerHTML]="rich(question.yes)"></div>
          </div>
        </div>
      }

      <div class="decide__link"><span>no</span></div>
      <div
        class="decide__otherwise"
        [class.is-yes]="answers().length === flow.questions.length && !answers().includes(true)"
        [class.is-off]="done() && answers().includes(true)"
        [innerHTML]="rich(flow.otherwise)"
      ></div>

      <figcaption class="flow__hint">
        @if (done()) {
          That is the path for your problem. Start over to try another.
        } @else {
          Answer each question for the problem in front of you — the first “yes” is your approach.
        }
      </figcaption>
    </figure>
  `,
})
export class DecideFlow {
  readonly block = input.required<DecideBlock>();
  protected readonly rich = useRich();
  protected readonly answers = signal<boolean[]>([]);

  protected readonly done = computed(() => {
    const given = this.answers();
    return given.includes(true) || given.length === this.block().questions.length;
  });

  protected readonly active = computed(() => (this.done() ? -1 : this.answers().length));

  protected answer(yes: boolean): void {
    this.answers.update((given) => [...given, yes]);
  }
}

/**
 * The flowchart of an algorithm's main loop. While it is on screen a
 * highlight walks the path the program takes — set up, test, one branch,
 * back to the test — so the shape of the loop is seen, not just read.
 */
@Component({
  selector: 'app-loop-flow',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @let flow = block();
    @let at = lit();
    <figure class="flow loop">
      <header class="flow__head">
        <span class="flow__tag">Algorithm flow</span>
        <span class="flow__title" [innerHTML]="rich(flow.title)"></span>
      </header>

      <div
        class="loop__node loop__node--start"
        [class.is-lit]="at === 'init'"
        [innerHTML]="rich(flow.init)"
      ></div>
      <div class="loop__down" aria-hidden="true"></div>

      <div class="loop__body">
        <div class="loop__test-row">
          <div class="loop__test" [class.is-lit]="at === 'test'">
            <span class="decide__diamond" aria-hidden="true">?</span>
            <span [innerHTML]="rich(flow.test)"></span>
          </div>
          <span class="loop__exit-arrow" aria-hidden="true">no</span>
          <div
            class="loop__node loop__node--exit"
            [class.is-lit]="at === 'exit'"
            [innerHTML]="rich(flow.exit)"
          ></div>
        </div>
        <div class="loop__down loop__down--yes" aria-hidden="true"><span>yes</span></div>

        @if (flow.step) {
          <div
            class="loop__node"
            [class.is-lit]="at === 'step'"
            [innerHTML]="rich(flow.step)"
          ></div>
          <div class="loop__down" aria-hidden="true"></div>
        }

        <div class="loop__cases" [style.--cases]="flow.cases.length">
          @for (branch of flow.cases; track $index) {
            <div class="loop__case" [class.is-lit]="at === 'case' + $index">
              <span class="loop__when" [innerHTML]="rich(branch.when)"></span>
              <span class="loop__then" [innerHTML]="rich(branch.then)"></span>
            </div>
          }
        </div>
        <div class="loop__back" aria-hidden="true">↺ back to the test</div>
      </div>

      @if (flow.caption) {
        <figcaption class="flow__hint" [innerHTML]="rich(flow.caption)"></figcaption>
      }
    </figure>
  `,
})
export class LoopFlow {
  readonly block = input.required<LoopBlock>();
  protected readonly rich = useRich();

  /** The order a run visits the boxes in: every branch once, then the exit. */
  private readonly path = computed(() => {
    const { step, cases } = this.block();
    const out = ['init'];
    cases.forEach((_, i) => {
      out.push('test');
      if (step) out.push('step');
      out.push('case' + i);
    });
    out.push('test', 'exit', 'exit');
    return out;
  });

  private readonly tick = signal(-1);
  protected readonly lit = computed(() => {
    const at = this.tick();
    return at < 0 ? '' : this.path()[at % this.path().length];
  });

  constructor() {
    const host = inject(ElementRef).nativeElement as HTMLElement;
    const destroy = inject(DestroyRef);
    let timer: ReturnType<typeof setInterval> | undefined;
    const stop = (): void => {
      clearInterval(timer);
      timer = undefined;
    };
    destroy.onDestroy(stop);

    const reduced =
      typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced || typeof IntersectionObserver !== 'function') return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return stop();
        if (timer === undefined) timer = setInterval(() => this.tick.update((t) => t + 1), 850);
      },
      { threshold: 0.4 },
    );
    observer.observe(host);
    destroy.onDestroy(() => observer.disconnect());
  }
}
