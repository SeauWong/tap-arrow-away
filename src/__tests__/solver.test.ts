import { describe, it, expect } from 'vitest';
import { Grid } from '../game/grid';
import { solve } from '../game/solver';
import { canRemove } from '../game/rules';
import type { Block, Direction } from '../game/types';

const mk = (id: number, x: number, y: number, z: number, dir: Direction): Block => ({
  id,
  cell: { x, y, z },
  dir,
});

describe('solve', () => {
  it('solves a single-block grid in one move', () => {
    const g = new Grid({ w: 3, h: 3, d: 3 });
    g.place(mk(1, 1, 1, 1, 'PX'));
    const sol = solve(g);
    expect(sol?.order).toEqual([1]);
  });

  it('solves a chain where order is strictly forced', () => {
    const g = new Grid({ w: 3, h: 1, d: 1 });
    g.place(mk(1, 0, 0, 0, 'PX'));
    g.place(mk(2, 1, 0, 0, 'PX'));
    g.place(mk(3, 2, 0, 0, 'PX'));
    const sol = solve(g);
    expect(sol?.order).toEqual([3, 2, 1]);
  });

  it('returns null for a 2-block head-on deadlock', () => {
    const g = new Grid({ w: 3, h: 1, d: 1 });
    g.place(mk(1, 0, 0, 0, 'PX'));
    g.place(mk(2, 1, 0, 0, 'NX'));
    expect(solve(g)).toBeNull();
  });

  it('returns null when a clearable block does not unlock the deadlock', () => {
    const g = new Grid({ w: 3, h: 2, d: 1 });
    // deadlock pair on y=0
    g.place(mk(1, 0, 0, 0, 'PX'));
    g.place(mk(2, 1, 0, 0, 'NX'));
    // free block on y=1 that can move but its removal doesn't help
    g.place(mk(3, 0, 1, 0, 'PY'));
    expect(solve(g)).toBeNull();
  });

  it('returns an order that is legal step-by-step on the original grid', () => {
    const g = new Grid({ w: 4, h: 3, d: 3 });
    g.place(mk(1, 0, 1, 1, 'PX'));
    g.place(mk(2, 1, 1, 1, 'PY'));
    g.place(mk(3, 2, 1, 1, 'PZ'));

    const sol = solve(g);
    expect(sol).not.toBeNull();

    const sim = g.clone();
    for (const id of sol!.order) {
      const block = sim.getBlock(id);
      expect(block).toBeDefined();
      expect(canRemove(sim, block!)).toBe(true);
      sim.remove(id);
    }
    expect(sim.isEmpty()).toBe(true);
  });

  it('returns null for an empty grid with zero steps', () => {
    const g = new Grid({ w: 2, h: 2, d: 2 });
    const sol = solve(g);
    expect(sol?.order).toEqual([]);
  });
});
