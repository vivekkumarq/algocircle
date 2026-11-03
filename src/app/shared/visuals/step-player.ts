import { DestroyRef, ElementRef, Signal, computed, inject, signal } from '@angular/core';

export interface StepPlayer {
  /** Index of the step currently on screen. */
  readonly index: Signal<number>;
  readonly playing: Signal<boolean>;
  readonly atStart: Signal<boolean>;
  readonly atEnd: Signal<boolean>;
  /** Playback speed multiplier: 1, 2 or 0.5. */
  readonly speed: Signal<number>;
  /** True while the diagram is looping on its own, like a GIF. */
  readonly auto: Signal<boolean>;
  next(): void;
  previous(): void;
  toggle(): void;
  reset(): void;
  seek(index: number): void;
  cycleSpeed(): void;
}

/**
 * The controls every stepped diagram shares. The template expects the host
 * component to expose `player` and `frames`.
 */
export const CONTROLS = `
  <div class="viz-scrub">
    <input
      type="range"
      min="0"
      [max]="frames.length - 1"
      [value]="player.index()"
      (input)="player.seek(+$any($event.target).value)"
      aria-label="Scrub through the animation"
      [style.--viz-fill]="(frames.length > 1 ? (player.index() / (frames.length - 1)) * 100 : 100) + '%'"
    />
  </div>
  <div class="viz-controls">
    <button type="button" class="viz-btn viz-btn--icon" (click)="player.reset()" aria-label="Restart" title="Restart">↺</button>
    <button type="button" class="viz-btn viz-btn--back" (click)="player.previous()" [disabled]="player.atStart()">Back</button>
    <button type="button" class="viz-btn viz-btn--primary viz-btn--play" (click)="player.toggle()">
      {{ player.playing() ? '❚❚ Pause' : '▶ Play' }}
    </button>
    <button type="button" class="viz-btn viz-btn--next" (click)="player.next()" [disabled]="player.atEnd()">Step</button>
    <button type="button" class="viz-btn viz-btn--speed" (click)="player.cycleSpeed()" aria-label="Playback speed" title="Playback speed">{{ player.speed() }}×</button>
    @if (player.auto()) {
      <span class="viz-live" title="Playing on a loop. Press any control to take over."><i></i>looping</span>
    }
    <span class="viz-progress">{{ player.index() + 1 }} / {{ frames.length }}</span>
  </div>
`;

const SPEEDS = [1, 2, 0.5];

/**
 * Shared playback for the animated diagrams.
 *
 * A diagram loops on its own while it is on screen, like a GIF, and stops the
 * moment it scrolls away, so a page full of diagrams costs nothing off screen.
 * The first time the reader touches a control the loop hands over to them and
 * never restarts. Readers who ask for reduced motion get no autoplay. Arrow
 * keys step and Space plays or pauses once the diagram has focus.
 */
export function createStepPlayer(total: () => number, intervalMs = 1100): StepPlayer {
  const index = signal(0);
  const playing = signal(false);
  const speed = signal(1);
  const auto = signal(false);
  let timer: ReturnType<typeof setInterval> | undefined;
  let tookOver = false;
  let restAtEnd = 0;

  const last = (): number => total() - 1;

  const stop = (): void => {
    if (timer !== undefined) clearInterval(timer);
    timer = undefined;
    playing.set(false);
    auto.set(false);
  };

  const advance = (): void => {
    if (index() < last()) {
      index.update((value) => value + 1);
      return;
    }
    if (!auto()) {
      stop();
      return;
    }
    // Looping: hold the final frame for a few beats, then start over.
    if (++restAtEnd >= 3) {
      restAtEnd = 0;
      index.set(0);
    }
  };

  const start = (looping: boolean): void => {
    if (timer !== undefined) clearInterval(timer);
    if (!looping && index() >= last()) index.set(0);
    playing.set(true);
    auto.set(looping);
    restAtEnd = 0;
    timer = setInterval(advance, intervalMs / speed());
  };

  /** Any manual control ends the autoplay for good. */
  const manual = (): void => {
    tookOver = true;
    stop();
  };

  const host = inject(ElementRef).nativeElement as HTMLElement;
  const destroy = inject(DestroyRef);
  destroy.onDestroy(stop);

  const reduced =
    typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (typeof IntersectionObserver === 'function' && !reduced) {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (tookOver) return;
        if (entry.isIntersecting) start(true);
        else stop();
      },
      { threshold: 0.55 },
    );
    observer.observe(host);
    destroy.onDestroy(() => observer.disconnect());
  }

  const player: StepPlayer = {
    index: index.asReadonly(),
    playing: playing.asReadonly(),
    speed: speed.asReadonly(),
    auto: auto.asReadonly(),
    atStart: computed(() => index() === 0),
    atEnd: computed(() => index() >= last()),

    next: () => {
      manual();
      index.update((value) => Math.min(value + 1, last()));
    },

    previous: () => {
      manual();
      index.update((value) => Math.max(value - 1, 0));
    },

    toggle: () => {
      const wasPlaying = playing();
      manual();
      if (!wasPlaying) start(false);
    },

    reset: () => {
      manual();
      index.set(0);
    },

    seek: (value: number) => {
      manual();
      index.set(Math.max(0, Math.min(value, last())));
    },

    cycleSpeed: () => {
      speed.set(SPEEDS[(SPEEDS.indexOf(speed()) + 1) % SPEEDS.length]);
      if (playing()) start(auto());
    },
  };

  host.tabIndex = 0;
  host.setAttribute('aria-roledescription', 'animated diagram');
  host.setAttribute('aria-keyshortcuts', 'ArrowLeft ArrowRight Space');
  host.addEventListener('keydown', (event: KeyboardEvent) => {
    if ((event.target as HTMLElement).closest('input, button, textarea')) return;
    if (event.key === 'ArrowRight') player.next();
    else if (event.key === 'ArrowLeft') player.previous();
    else if (event.key === ' ') player.toggle();
    else return;
    event.preventDefault();
  });

  return player;
}
