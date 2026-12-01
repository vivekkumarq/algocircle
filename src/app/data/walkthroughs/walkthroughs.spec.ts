import { TOPICS } from '../topics.data';
import { WALK_SLUGS, loadWalk } from './load';

describe('walkthroughs', () => {
  it('has one for every topic', () => {
    expect([...WALK_SLUGS].sort()).toEqual(TOPICS.map((t) => t.slug).sort());
  });

  it('only points at things that are drawn, and fills every counter', async () => {
    for (const slug of WALK_SLUGS) {
      const walk = (await loadWalk(slug))!;
      expect(walk.steps.length, slug).toBeGreaterThanOrEqual(5);
      for (const item of walk.learn) {
        expect(item.at, `${slug}: ${item.text}`).toBeLessThan(walk.steps.length);
      }
      walk.steps.forEach((step, i) => {
        const where = `${slug} step ${i + 1}`;
        // Short enough for the step track, which gives each name one column.
        expect(step.label.length, where).toBeLessThanOrEqual(18);
        expect(step.text.length, where).toBeGreaterThan(0);
        expect(step.stats?.length ?? 0, where).toBe(walk.stats?.length ?? 0);

        const ids = step.scene.nodes.map((n) => n.id);
        expect(new Set(ids).size, `${where}: duplicate node ids`).toBe(ids.length);
        const drawn = new Set(ids);
        for (const e of step.scene.edges ?? []) {
          expect(drawn.has(e.from) && drawn.has(e.to), `${where}: edge ${e.from}>${e.to}`).toBe(true);
        }
        for (const t of step.scene.tags ?? []) expect(drawn.has(t.on), `${where}: tag ${t.id}`).toBe(true);
        for (const s of step.scene.spans ?? []) {
          expect(drawn.has(s.from) && drawn.has(s.to), `${where}: span ${s.id}`).toBe(true);
        }
        for (const line of step.changes ?? []) expect('+~-', `${where}: ${line}`).toContain(line[0]);
      });
    }
  });
});
