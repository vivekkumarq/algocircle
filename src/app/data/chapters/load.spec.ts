import { CHAPTERS } from './index';
import { LOADABLE_SLUGS, loadChapter } from './load';

describe('lesson loader', () => {
  it('has a loader for every lesson in the curriculum, and no others', () => {
    expect([...LOADABLE_SLUGS].sort()).toEqual(CHAPTERS.map((chapter) => chapter.slug).sort());
  });

  it('loads exactly the lesson the full list holds, plus its walkthrough', async () => {
    for (const chapter of CHAPTERS) {
      const { walk, ...lesson } = (await loadChapter(chapter.slug))!;
      expect(lesson).toEqual(chapter);
      expect(walk?.steps.length, chapter.slug).toBeGreaterThan(0);
    }
  });

  it('returns nothing for an unknown slug', async () => {
    expect(await loadChapter('nope')).toBeUndefined();
  });
});
