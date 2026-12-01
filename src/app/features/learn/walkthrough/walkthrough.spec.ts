import { TestBed } from '@angular/core/testing';
import { Walkthrough } from './walkthrough';
import { loadWalk } from '../../../data/walkthroughs/load';

describe('Walkthrough', () => {
  async function render() {
    const walk = await loadWalk('two-pointers');
    const fixture = TestBed.createComponent(Walkthrough);
    fixture.componentRef.setInput('walk', walk);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    const click = async (selector: string) => {
      (el.querySelector(selector) as HTMLButtonElement).click();
      await fixture.whenStable();
    };
    return { el, click };
  }

  it('steps forward and back, and names the next step on the button', async () => {
    const { el, click } = await render();
    expect(el.querySelector('.card__top')?.textContent).toContain('Step 1 / 8');
    expect(el.querySelector('.bar__back')?.hasAttribute('disabled')).toBe(true);
    expect(el.querySelector('.bar__next')?.textContent).toContain('Next: Try every pair');

    await click('.bar__next');
    await click('.bar__next');
    expect(el.querySelector('.card__top')?.textContent).toContain('Step 3 / 8');
    expect(el.querySelectorAll('.wk-tag').length).toBe(2); // L and R
    expect(el.querySelector('.stat dd')?.textContent).toBe('1');

    await click('.bar__back');
    expect(el.querySelector('.card__top')?.textContent).toContain('Step 2 / 8');
  });

  it('jumps from the step track and offers to start over at the end', async () => {
    const { el, click } = await render();
    const dots = el.querySelectorAll<HTMLButtonElement>('.track button');
    expect(dots.length).toBe(8);

    await click('.track li:last-child button');
    expect(el.querySelector('.track [aria-current="step"]')?.textContent).toContain('Recap');
    expect(el.querySelector('.bar__next')?.textContent).toContain('Start over');
    // Every "you'll pick up" item is ticked by the last step.
    expect(el.querySelectorAll('.learn li.is-got').length).toBe(el.querySelectorAll('.learn li').length);

    await click('.bar__next');
    expect(el.querySelector('.card__top')?.textContent).toContain('Step 1 / 8');
  });
});
