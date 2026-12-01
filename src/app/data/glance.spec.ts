import { GLANCE } from './glance.data';
import { TOPICS } from './topics.data';

describe('at-a-glance cards', () => {
  it('has a complete card for every topic, and none for topics that do not exist', () => {
    expect(Object.keys(GLANCE).sort()).toEqual(TOPICS.map((t) => t.slug).sort());
    for (const [slug, g] of Object.entries(GLANCE)) {
      expect(g.analogy.length, slug).toBeGreaterThan(40);
      expect(g.insight.length, slug).toBeGreaterThan(40);
      expect(g.useWhen.length, slug).toBeGreaterThan(0);
      expect(g.avoidWhen.length, slug).toBeGreaterThan(0);
    }
  });
});
